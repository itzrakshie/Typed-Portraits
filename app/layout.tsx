import "./globals.css";
export const metadata = { title: "Typed Portraits", description: "Turn a photo into a portrait made of your own words." };
export default function Layout({ children }: { children: React.ReactNode }) {
  return (<html lang="en"><head>
    <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,300;9..144,900&family=IBM+Plex+Mono:wght@400;700&display=swap" />
  </head><body>{children}</body></html>);
}
