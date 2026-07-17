import "./globals.css";

export const metadata = {
  title: "Slack And Teams AI Agent",
  description: "Design AI workflows that behave well inside Slack, Teams, and shared work channels.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
