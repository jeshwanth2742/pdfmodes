import type {Metadata, Viewport} from "next";
import "./globals.css";
export const metadata: Metadata = {
 title: "PDFModes — Read PDFs in Dark Mode",
 description: "Read PDFs comfortably with five reading modes, zoom, text search and private, browser-only rendering. No sign-up or uploads to a server.",
 applicationName: "PDFModes",
 openGraph: {title:"PDFModes — Read PDFs in Dark Mode",description:"Easy on your eyes. Private by design. Free forever.",type:"website"},
 robots:{index:true,follow:true},
 icons:{icon:"/icon.svg"},
};
export const viewport: Viewport = {width:"device-width",initialScale:1,themeColor:"#111015"};
export default function RootLayout({children}:{children:React.ReactNode}) {
 return <html lang="en"><body>{children}</body></html>;
}
