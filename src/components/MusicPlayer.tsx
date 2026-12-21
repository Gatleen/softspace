import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { ChevronLeft, ChevronRight, Upload } from "lucide-react";
import SoftSpaceCard from "./ui/SoftSpaceCard";
import SoftButton from "./ui/SoftButton";
import { fetchCustomPlaylists, addPlaylist, type Playlist } from "../lib/playlists";
import { recordPlaylistAdded } from "../lib/achievements";
import "./music.css";

const PLAYLIST_DATA: Playlist[] = [
  {
    id: "lofi",
    name: "Go Gatleen!",
    embedUrl: "https://open.spotify.com/embed/playlist/2klSJisbPa74QBCgz9hu9X?utm_source=generator",
    image: "/GoGatleen!.png",
    color: "#B8DFF7",
  },
];

const EMPTY_FORM = { name: "", spotifyUrl: "", imageDataUrl: "" };

/** Vinyl turntable + Spotify embed. Custom playlists persist via Supabase (lib/playlists). */
const MusicPlayer = () => {
  const [playlists, setPlaylists] = useState<Playlist[]>(PLAYLIST_DATA);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [showAddForm, setShowAddForm] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetchCustomPlaylists().then((custom) => {
      if (custom.length) setPlaylists((prev) => [...prev, ...custom]);
    });
  }, []);

  const currentTrack = playlists[currentIdx];
  const step = (d: number) => setCurrentIdx((i) => (i + d + playlists.length) % playlists.length);

  const handleImageUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => setForm((f) => ({ ...f, imageDataUrl: reader.result as string }));
    reader.readAsDataURL(file);
  };

  const handleAddPlaylist = async () => {
    if (!form.name.trim() || !form.spotifyUrl.trim() || !form.imageDataUrl) {
      setFormError("Add a name, a Spotify link and a cover image.");
      return;
    }
    setSubmitting(true);
    setFormError("");
    try {
      const playlist = await addPlaylist(
        { name: form.name.trim(), spotifyUrl: form.spotifyUrl.trim(), imageDataUrl: form.imageDataUrl },
        playlists.length,
      );
      setPlaylists((prev) => [...prev, playlist]);
      setCurrentIdx(playlists.length);
      setForm(EMPTY_FORM);
      setShowAddForm(false);
      recordPlaylistAdded();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Couldn't save that playlist.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SoftSpaceCard icon="ui_music" tone="lavender" title="Now Vibe-ing" subtitle={currentTrack.name} bodyPadding="16px 18px 18px">
      <div className="ss-turntable">
        {playlists.length > 1 && <button className="ss-iconbtn" aria-label="Previous playlist" onClick={() => step(-1)}><ChevronLeft size={18} /></button>}
        <div className="ss-vinyl-wrap">
          <div className="ss-vinyl-glow" style={{ background: `radial-gradient(circle, ${currentTrack.color}AA 0%, transparent 70%)` }} />
          <div className="ss-vinyl">
            <div className="ss-vinyl__label"><img src={currentTrack.image} alt={`${currentTrack.name} cover`} /></div>
            <div className="ss-vinyl__spindle" />
          </div>
          <div className="ss-tonearm" aria-hidden />
        </div>
        {playlists.length > 1 && <button className="ss-iconbtn" aria-label="Next playlist" onClick={() => step(1)}><ChevronRight size={18} /></button>}
      </div>

      {playlists.length > 1 && (
        <div className="ss-dots" role="tablist" aria-label="Playlists">
          {playlists.map((p, index) => (
            <button key={p.id} role="tab" aria-selected={currentIdx === index} aria-label={p.name} onClick={() => setCurrentIdx(index)} />
          ))}
        </div>
      )}

      <div className="ss-embed">
        <iframe
          key={currentTrack.embedUrl}
          src={currentTrack.embedUrl}
          width="100%" height="80"
          style={{ border: "none", display: "block" }}
          allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
          loading="lazy"
          title={`Spotify player: ${currentTrack.name}`}
        />
      </div>
      <p className="ss-hint">Log in to Spotify in this browser for full songs.</p>

      {!showAddForm ? (
        <SoftButton variant="secondary" size="sm" icon="ui_plus" block onClick={() => setShowAddForm(true)}>Add a playlist</SoftButton>
      ) : (
        <form className="ss-inset" onSubmit={(e) => { e.preventDefault(); handleAddPlaylist(); }}>
          <div className="ss-label">New playlist</div>
          <div style={{ display: "grid", gap: 8 }}>
            <input className="ss-input" aria-label="Playlist name" placeholder="Playlist name" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} />
            <input className="ss-input" aria-label="Spotify playlist link" placeholder="https://open.spotify.com/playlist/…" value={form.spotifyUrl} onChange={(e) => setForm((f) => ({ ...f, spotifyUrl: e.target.value }))} />
            <input ref={fileInputRef} type="file" accept="image/*" hidden onChange={handleImageUpload} />
            <SoftButton variant="secondary" size="sm" trailing={<Upload size={14} />} onClick={() => fileInputRef.current?.click()}>
              {form.imageDataUrl ? "Cover selected ✓" : "Upload cover image"}
            </SoftButton>
            {formError && <div className="ss-alert ss-alert--error" role="alert">{formError}</div>}
            <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
              <SoftButton variant="ghost" size="sm" onClick={() => { setShowAddForm(false); setForm(EMPTY_FORM); setFormError(""); }}>Cancel</SoftButton>
              <SoftButton type="submit" size="sm" loading={submitting}>Save playlist</SoftButton>
            </div>
          </div>
        </form>
      )}
    </SoftSpaceCard>
  );
};

export default MusicPlayer;
