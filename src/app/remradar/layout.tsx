import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "remRADAR — RADARCharts by REM",
  description: "The official music, releases and video archive for remRADAR, the RADARCharts by REM music discovery platform.",
  alternates: { canonical: "https://rem.radarcharts.net" },
  openGraph: {
    title: "remRADAR — RADARCharts by REM",
    description: "Official releases, videos and playlists from RADARCharts by REM.",
    url: "https://rem.radarcharts.net",
    type: "website",
  },
};

export default function RemRadarLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
