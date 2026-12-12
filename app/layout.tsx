import "./globals.css";
export const metadata = { title: "Santa's Workshop – The AI Gift Council", description: "Three elves debate. Santa decides. Find a thoughtful gift." };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body className="min-h-screen bg-pine text-cream font-display antialiased">{children}</body></html>;
}
