import './globals.css'
import { EVENT } from '@/lib/config'

export const metadata = { title: EVENT, robots: { index: false } }

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>
        <main>{children}</main>
      </body>
    </html>
  )
}
