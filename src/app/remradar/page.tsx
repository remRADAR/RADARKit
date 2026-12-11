import {
  ArrowUpRight,
  ChevronDown,
  Disc3,
  ExternalLink,
  Instagram,
  Menu,
  Play,
  Radio,
  Sparkles,
  Star,
  X,
  Youtube,
} from "lucide-react";
import styles from "./remradar.module.css";

const releases = [
  {
    index: "01",
    title: "The Last Dance",
    kind: "EP",
    year: "2026",
    note: "Latest release",
    href: "https://open.spotify.com/album/47UWLzYUhatf1We5R8Dc3e",
  },
  {
    index: "02",
    title: "Lotion Drill",
    kind: "Album",
    year: "2026",
    note: "Popular release",
    href: "https://open.spotify.com/album/6OGohOHeZ1fsRzdLANgtWk",
  },
  {
    index: "03",
    title: "The Industry Messiah",
    kind: "Album",
    year: "2026",
    note: "Popular release",
    href: "https://open.spotify.com/album/0teO0j4VXlsQExed0e0aHI",
  },
];

const videos = [
  { title: "Besting", subtitle: "TELMAN GRAY — Topic", href: "https://www.youtube.com/watch?v=PZOZgK9cOOY", id: "PZOZgK9cOOY" },
  { title: "Benzema", subtitle: "TELMAN GRAY — Topic", href: "https://www.youtube.com/watch?v=JM8cSDagkJM", id: "JM8cSDagkJM" },
  { title: "Stupid Queue", subtitle: "TELMAN GRAY — Topic", href: "https://www.youtube.com/watch?v=5CPVGwbUT4w", id: "5CPVGwbUT4w" },
  { title: "Rebirth", subtitle: "TELMAN", href: "https://www.youtube.com/watch?v=CVucCb0LhP4", id: "CVucCb0LhP4" },
  { title: "Holy Ghost", subtitle: "TELMAN GRAY — Topic", href: "https://www.youtube.com/watch?v=Hv74Pe4qRRw", id: "Hv74Pe4qRRw" },
  { title: "Daily", subtitle: "TELMAN", href: "https://www.youtube.com/watch?v=fxM7y5EQ22Q", id: "fxM7y5EQ22Q" },
];

const spotifyPlaylists = [
  ["Top 10 RADAR CHART", "https://open.spotify.com/playlist/2JQ5ULxBNkpEvGZLyxC9OC"],
  ["TOP 100 ABUJA", "https://open.spotify.com/playlist/3QLLaIStWTq6I5ulyvc0FW"],
  ["THE GREAT WALL ABUJA", "https://open.spotify.com/playlist/6glXNqgtoTT73dKQuE7YbU"],
  ["RADARMusic · stayAKTiV", "https://open.spotify.com/playlist/2fZTA6pIsqQdyWpwfGczij"],
] as const;

export default function RemRadarPage() {
  return (
    <main className={styles.site} id="top">
      <header className={styles.header}>
        <a className={styles.brand} href="#top" aria-label="remRADAR home">
          <span className={styles.brandMark} aria-hidden="true"><Star size={16} fill="currentColor" /></span>
          <span>remRADAR</span>
        </a>
        <nav className={styles.desktopNav} aria-label="Primary navigation">
          <a href="#releases">Releases</a>
          <a href="#videos">Videos</a>
          <a href="#playlists">Playlists</a>
        </nav>
        <div className={styles.headerActions}>
          <a className={styles.radarLink} href="https://radarcharts.net" target="_blank" rel="noreferrer">RADARCharts <ArrowUpRight size={14} /></a>
          <details className={styles.menuDetails}>
            <summary aria-label="Open menu"><Menu size={18} /><span>Menu</span></summary>
            <div className={styles.menuPanel}>
              <a href="#about">About remRADAR</a>
              <a href="#management">Management</a>
              <a href="https://www.youtube.com/@remradar" target="_blank" rel="noreferrer">YouTube <ExternalLink size={13} /></a>
            </div>
          </details>
        </div>
      </header>

      <section className={styles.hero} aria-labelledby="hero-title">
        <div className={styles.starField} aria-hidden="true" />
        <div className={styles.heroTopline}><span>(01 / RADARMUSIC)</span><span>Official archive / 2026</span></div>
        <h1 id="hero-title">The charts,<br /><em>unfolded.</em></h1>
        <p className={styles.heroLede}>Music, releases, editorial playlists and the official video archive from RADARCharts by REM.</p>
        <div className={styles.orbit} aria-label="remRADAR music orbit">
          <span className={`${styles.orbitLabel} ${styles.orbitLabelOne}`}>Charts</span>
          <span className={`${styles.orbitLabel} ${styles.orbitLabelTwo}`}>Releases</span>
          <span className={`${styles.orbitLabel} ${styles.orbitLabelThree}`}>Videos</span>
          <span className={`${styles.orbitLabel} ${styles.orbitLabelFour}`}>Curated</span>
          <div className={styles.planet}><div className={styles.planetMark}>R</div><span>REM<br />RADAR</span></div>
        </div>
        <a className={styles.scrollCue} href="#releases"><ChevronDown size={16} /> Explore the signal</a>
      </section>

      <section className={styles.section} id="releases" aria-labelledby="releases-title">
        <div className={styles.sectionHeader}><p className={styles.kicker}>02 / Official releases</p><h2 id="releases-title">In rotation<span>.</span></h2><p>Music released and surfaced through the remRADAR ecosystem. Open each record on Spotify.</p></div>
        <div className={styles.releaseGrid}>
          {releases.map((release) => (
            <a className={styles.releaseCard} href={release.href} target="_blank" rel="noreferrer" key={release.title}>
              <div className={styles.releaseArt}><Disc3 size={28} /><span>{release.index}</span><b>REM<br />RADAR</b></div>
              <div className={styles.releaseMeta}><span>{release.note}</span><strong>{release.title}</strong><small>{release.kind} · {release.year} <ExternalLink size={12} /></small></div>
            </a>
          ))}
        </div>
        <a className={styles.textLink} href="https://open.spotify.com/artist/2thjjN7ve20wGRxYOjqszO" target="_blank" rel="noreferrer">Open remRADAR on Spotify <ArrowUpRight size={15} /></a>
      </section>

      <section className={`${styles.section} ${styles.videoSection}`} id="videos" aria-labelledby="videos-title">
        <div className={styles.sectionHeader}><p className={styles.kicker}>03 / Official YouTube</p><h2 id="videos-title">Moving pictures<span>.</span></h2><p>The public video archive, from RADARCharts programming to the TELMAN catalogue.</p></div>
        <div className={styles.videoGrid}>
          {videos.map((video, index) => (
            <a className={styles.videoCard} href={video.href} target="_blank" rel="noreferrer" key={video.id}>
              <div className={styles.videoThumb} style={{ backgroundImage: `url(https://i.ytimg.com/vi/${video.id}/hqdefault.jpg)` }}><span>{String(index + 1).padStart(2, "0")}</span><i><Play size={16} fill="currentColor" /></i></div>
              <div><strong>{video.title}</strong><small>{video.subtitle}</small></div>
            </a>
          ))}
        </div>
        <a className={styles.textLink} href="https://www.youtube.com/@remradar" target="_blank" rel="noreferrer">Visit the official channel <Youtube size={16} /></a>
      </section>

      <section className={styles.splitSection} id="playlists" aria-labelledby="playlists-title">
        <div className={styles.splitCopy}><p className={styles.kicker}>04 / Curated listening</p><h2 id="playlists-title">The radar<br /><em>never sleeps.</em></h2><p>From Abuja to the wider world, these are the shared listening rooms where emerging sounds meet the people ready to move with them.</p><a className={styles.button} href="https://open.spotify.com/artist/2thjjN7ve20wGRxYOjqszO" target="_blank" rel="noreferrer">Open Spotify profile <ArrowUpRight size={15} /></a></div>
        <div className={styles.playlistList}>{spotifyPlaylists.map(([title, href], index) => <a href={href} target="_blank" rel="noreferrer" key={title}><span>0{index + 1}</span><strong>{title}</strong><ArrowUpRight size={15} /></a>)}</div>
      </section>

      <section className={styles.aboutSection} id="about" aria-labelledby="about-title">
        <div><p className={styles.kicker}>05 / The REM signal</p><h2 id="about-title">Protecting the music as <em>remRADAR.</em></h2></div>
        <div className={styles.aboutCopy}><p>remRADAR, popularly known as RADARCharts by REM, is a next-generation music discovery and artist empowerment platform built to spotlight emerging talent and redefine how music moves.</p><p>This is the official media archive for the brand: releases, playlists, video programming and the people shaping the signal.</p><div className={styles.socials}><a href="https://www.instagram.com/remradar/" target="_blank" rel="noreferrer"><Instagram size={15} /> Instagram</a><a href="https://www.youtube.com/@remradar" target="_blank" rel="noreferrer"><Youtube size={15} /> YouTube</a><a href="https://open.spotify.com/artist/2thjjN7ve20wGRxYOjqszO" target="_blank" rel="noreferrer"><Radio size={15} /> Spotify</a></div></div>
      </section>

      <section className={styles.management} id="management" aria-labelledby="management-title"><p className={styles.kicker}>06 / The network</p><h2 id="management-title">Built with REM.</h2><div className={styles.managementGrid}><a href="https://open.spotify.com/artist/2thjjN7ve20wGRxYOjqszO" target="_blank" rel="noreferrer"><span>remRADAR</span><strong>Official music profile <ArrowUpRight size={15} /></strong></a><a href="https://open.spotify.com/artist/3Ubmm0KKdzb2EfZBZOcy8S" target="_blank" rel="noreferrer"><span>ROYAL EMPIRE MANAGEMENT</span><strong>Management profile <ArrowUpRight size={15} /></strong></a><a href="https://youtube.com/@remmgt" target="_blank" rel="noreferrer"><span>ROYAL EMPIRE MANAGEMENT</span><strong>Official YouTube <ArrowUpRight size={15} /></strong></a></div></section>

      <footer className={styles.footer}><span>remRADAR / RADARCharts by REM</span><span>Protect the music. Protect the fans.</span><a href="https://radarcharts.net" target="_blank" rel="noreferrer">radarcharts.net <ArrowUpRight size={13} /></a></footer>
    </main>
  );
}
