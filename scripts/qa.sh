#!/bin/bash
# End-to-end API checks against a production build, using a local MOCK provider (not a real AI). Run: npm run build && npm run qa
cd "$(dirname "$0")/.."; PASS=0; FAILN=0; KEY=sk-test-SECRET123
node scripts/mock-provider.mjs & MP=$!
P="AI_API_KEY=$KEY AI_BASE_URL=http://127.0.0.1:4010"
env $P AI_TOTAL_BUDGET_MS=6000 AI_CALL_TIMEOUT_MS=2000 RATE_LIMIT_PER_MIN=1000 npx next start -p 3121 >/tmp/a.log 2>&1 &
env RATE_LIMIT_PER_MIN=3 npx next start -p 3122 >/tmp/b.log 2>&1 &
env $P AI_DAILY_LIMIT=2 RATE_LIMIT_PER_MIN=1000 npx next start -p 3123 >/tmp/c.log 2>&1 &
env CLIENT_IP_HEADER=x-test-ip RATE_LIMIT_PER_MIN=2 npx next start -p 3124 >/tmp/d.log 2>&1 &
env CLIENT_IP_HEADER=x-test-ip RATE_LIMIT_PER_MIN=100 GLOBAL_RATE_LIMIT_PER_MIN=3 npx next start -p 3125 >/tmp/e.log 2>&1 &
for p in 3121 3122 3123 3124 3125; do for i in $(seq 40); do curl -s localhost:$p >/dev/null && break; sleep 1; done; done
B='{"recipient":"my sister","ageGroup":"Adult (18-64)","interests":"hiking","occasion":"Christmas","budget":40,"currency":"USD"}'
post(){ curl -s -m 30 -XPOST localhost:$1/api/generate-gifts -H 'content-type: application/json' "${@:3}" -d "$2" -w '\n%{http_code}'; }
t(){ local name=$1 port=$2 body=$3 want=$4 g=$5; shift 5; local out=$(post $port "$body" "$@"); local code=${out##*$'\n'}
  if [[ $code == $want && ( -z $g || $out == *"$g"* ) ]]; then PASS=$((PASS+1)); echo "PASS $name ($code)"; else FAILN=$((FAILN+1)); echo "FAIL $name got $code: ${out:0:170}"; fi; }
mode(){ curl -s localhost:4010/set/$1 >/dev/null; }
AV(){ echo "${B/\}/,\"avoid\":\"$1\"\}}"; }
mode good;        t "live good" 3121 "$B" 200 '"mode":"live"'
mode mismatch;    t "selected_elf mismatch" 3121 "$B" 502 '"code":"VERDICT"'
mode flaky;       t "malformed then good recovers" 3121 "$B" 200 '"mode":"live"'
mode malformed;   t "malformed JSON" 3121 "$B" 502 '"code":"MALFORMED"'
mode html;        t "non-JSON provider response" 3121 "$B" 502 '"code":"MALFORMED"'
mode overbudget;  t "over-budget prices" 3121 "$B" 502 '"code":"BUDGET"'
mode short;       t "7-turn debate" 3121 "$B" 502 '"code":"SCHEMA"'
mode long;        t "46-word turn" 3121 "$B" 502 '"code":"SCHEMA"'
mode wrongstart;  t "debate starts with Sentimental" 3121 "$B" 502 '"code":"DEBATE"'
mode nochallenge; t "no challenge/context" 3121 "$B" 502 '"code":"DEBATE"'
mode badwinner;   t "Santa picks unknown gift" 3121 "$B" 502 '"code":"VERDICT"'
mode rejextra;    t "3 rejected alternatives" 3121 "$B" 502 '"code":"VERDICT"'
mode 401;         t "auth failure" 3121 "$B" 502 '"code":"AUTH"'
mode 500;         t "provider 500" 3121 "$B" 502 '"code":"BUSY"'
mode hang; s=$(date +%s.%N); t "network timeout" 3121 "$B" 502 '"code":"NETWORK"'; e=$(echo "$(date +%s.%N) - $s" | bc)
if (( $(echo "$e <= 6.5" | bc) )); then PASS=$((PASS+1)); echo "PASS timeout total ${e}s within 6s budget"; else FAILN=$((FAILN+1)); echo "FAIL timeout took ${e}s"; fi
mode good
t "avoid plural (llamas)" 3121 "$(AV 'llamas')" 502 '"code":"AVOID"'
t "avoid with 'no' prefix" 3121 "$(AV 'no backpacks, spiders')" 502 '"code":"AVOID"'
t "avoid multi-word" 3121 "$(AV 'costume picnic')" 502 '"code":"AVOID"'
t "avoid unrelated item allowed" 3121 "$(AV 'candles, socks')" 200 '"mode":"live"'
D="${B/\}/,\"demo\":true\}}"
t "demo (forced)" 3121 "$D" 200 '"mode":"demo"'
n=$(post 3121 "$D" | grep -o '"elf":"[A-Za-z]*","message"' | wc -l)
if (( n>=8 && n<=10 )); then PASS=$((PASS+1)); echo "PASS demo debate turns=$n"; else FAILN=$((FAILN+1)); echo "FAIL demo turns=$n"; fi
t "demo budget 1" 3121 '{"recipient":"sis","ageGroup":"Adult (18-64)","interests":"chess","occasion":"X","budget":1,"currency":"USD","demo":true}' 200 '"mode":"demo"'
t "budget below 1 rejected" 3121 '{"recipient":"sis","ageGroup":"Adult (18-64)","interests":"chess","occasion":"X","budget":0.5,"currency":"USD"}' 400 'at least 1'
t "unknown currency rejected" 3121 "${B/USD/ZZZ}" 400 'Invalid enum'
t "email rejected" 3121 '{"recipient":"a@b.com","ageGroup":"Adult (18-64)","interests":"xx","occasion":"X","budget":10,"currency":"USD"}' 400 'emails'
t "street address rejected" 3121 '{"recipient":"sis","ageGroup":"Adult (18-64)","interests":"lives at 12 Oak Street","occasion":"X","budget":10,"currency":"USD"}' 400 'addresses'
t "negative budget" 3121 '{"recipient":"sis","ageGroup":"Adult (18-64)","interests":"xx","occasion":"X","budget":-1,"currency":"USD"}' 400 'Budget'
big=$(python3 -c "print('{\"recipient\":\"'+'a'*9000+'\"}')"); t "oversized body" 3121 "$big" 413 'too large'
t "foreign Origin blocked" 3121 "$B" 403 'Forbidden' -H 'Origin: http://evil.example'
t "same Origin allowed" 3121 "$D" 200 '"mode":"demo"' -H 'Origin: http://localhost:3121'
for i in 1 2 3; do post 3122 "$B" -H "X-Forwarded-For: 9.9.9.$i" >/dev/null; done
t "spoofed X-Forwarded-For cannot bypass limit" 3122 "$B" 429 'Too many' -H 'X-Forwarded-For: 8.8.8.8'
for i in 1 2; do post 3124 "$D" -H 'x-test-ip: 1.1.1.1' >/dev/null; done
t "trusted header: ip1 limited" 3124 "$D" 429 'Too many' -H 'x-test-ip: 1.1.1.1'
t "trusted header: ip2 independent" 3124 "$D" 200 '"mode":"demo"' -H 'x-test-ip: 2.2.2.2'
for i in 1 2 3; do post 3125 "$D" -H "x-test-ip: 5.5.5.$i" >/dev/null; done
t "global ceiling across IPs" 3125 "$D" 429 'Too many' -H 'x-test-ip: 5.5.5.9'
mode good; t "daily cap call 1" 3123 "$B" 200 ''; t "daily cap call 2" 3123 "$B" 200 ''; t "daily cap call 3 blocked" 3123 "$B" 502 '"code":"QUOTA"'
cat /tmp/[a-e].log > /tmp/all.log
if grep -q -e "SECRET123" -e "my sister" -e "Sturdy trail" /tmp/all.log; then FAILN=$((FAILN+1)); echo "FAIL logs contain sensitive data"; else PASS=$((PASS+1)); echo "PASS logs contain no API key, input or AI content"; fi
pkill -f "next start"; kill $MP 2>/dev/null
echo "RESULT: $PASS passed, $FAILN failed"; [[ $FAILN == 0 ]]
