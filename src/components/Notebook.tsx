import { useState, useEffect, useRef, type ChangeEvent, type PointerEvent as RPointerEvent } from "react";
import { Box, Input, Textarea, Text, IconButton, Image } from "@chakra-ui/react";
import { Trash2, X, ArrowLeft } from "lucide-react";
import stickerPacks from "../data/stickerPacks.json";
import SoftSpaceCard from "./ui/SoftSpaceCard";
import SectionHeader from "./ui/SectionHeader";
import SoftButton from "./ui/SoftButton";
import EmptyState from "./ui/EmptyState";
import Modal from "./ui/Modal";
import PixelIcon from "./ui/PixelIcon";
import "./notebook.css";
import { JOURNAL_PROMPT_KEY } from "../lib/journalPrompts";
import { recordJournalEntryCount } from "../lib/achievements";
import { supabase } from "../lib/supabase";

// 🏗️ Data Structure
interface Attachment {
  id: string;
  src: string;
  x: number;
  y: number;
  width: number;
  rotation: number;
}

interface NoteEntry {
  id: string;
  title: string;
  content: string;
  createdAt: number;
  attachments: Attachment[];
}

const fmtDate = (ms: number) =>
  new Date(ms).toLocaleDateString("en-MY", { weekday: "short", month: "short", day: "numeric" });

const Notebook = () => {
  const [entries, setEntries] = useState<NoteEntry[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [saveState, setSaveState] = useState<"idle" | "pending" | "saved">("idle");
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  // 🖱️ Interaction State
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [resizingId, setResizingId] = useState<string | null>(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });

  const paperRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // 🎨 Sticker Drawer State
  const [isStickerDrawerOpen, setIsStickerDrawerOpen] = useState(false);
  const [selectedPackId, setSelectedPackId] = useState<string | null>(null);

  // Debounced title/content autosave — captures the target entry id at edit
  // time (not re-read at fire time), flushed immediately on entry-switch,
  // manual save, or the tab being backgrounded/closed.
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingSaveRef = useRef<{ id: string; updates: Partial<Pick<NoteEntry, "title" | "content">> } | null>(null);

  const flushPendingSave = () => {
    if (saveTimerRef.current) {
      clearTimeout(saveTimerRef.current);
      saveTimerRef.current = null;
    }
    const pending = pendingSaveRef.current;
    pendingSaveRef.current = null;
    if (!pending) return;
    supabase.from("journal_entries").update(pending.updates).eq("id", pending.id)
      .then(({ error }) => { if (error) console.warn("save entry:", error); else setSaveState("saved"); });
  };

  const scheduleTextSave = (entryId: string, field: "title" | "content", value: string) => {
    if (pendingSaveRef.current && pendingSaveRef.current.id !== entryId) flushPendingSave();
    pendingSaveRef.current = {
      id: entryId,
      updates: { ...pendingSaveRef.current?.updates, [field]: value },
    };
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    setSaveState("pending");
    saveTimerRef.current = setTimeout(flushPendingSave, 800);
  };

  const selectEntry = (id: string | null) => {
    flushPendingSave();
    setSelectedId(id);
  };

  useEffect(() => {
    const onVisibility = () => {
      if (document.visibilityState === "hidden") flushPendingSave();
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const [{ data: entriesData, error: entriesError }, { data: attachmentsData, error: attachmentsError }] =
        await Promise.all([
          supabase.from("journal_entries").select("*").order("created_at", { ascending: false }),
          supabase.from("journal_attachments").select("*"),
        ]);
      if (cancelled) return;
      if (entriesError || !entriesData) {
        if (entriesError) console.warn("load journal_entries:", entriesError);
        return;
      }
      if (attachmentsError) console.warn("load journal_attachments:", attachmentsError);

      const attachmentsByEntry = new Map<string, Attachment[]>();
      (attachmentsData ?? []).forEach((a) => {
        const list = attachmentsByEntry.get(a.entry_id) ?? [];
        list.push({ id: a.id, src: a.src, x: a.x, y: a.y, width: a.width, rotation: a.rotation });
        attachmentsByEntry.set(a.entry_id, list);
      });

      const loaded: NoteEntry[] = entriesData.map((e) => ({
        id: e.id,
        title: e.title,
        content: e.content,
        createdAt: new Date(e.created_at).getTime(),
        attachments: attachmentsByEntry.get(e.id) ?? [],
      }));
      // A prompt sent from the Journaling Dice ("Write it") starts a fresh page
      let pending: string | null = null;
      try { pending = sessionStorage.getItem(JOURNAL_PROMPT_KEY); sessionStorage.removeItem(JOURNAL_PROMPT_KEY); } catch { /* ignore */ }
      if (pending) {
        const id = crypto.randomUUID();
        const fresh: NoteEntry = { id, title: pending, content: "", createdAt: new Date().getTime(), attachments: [] };
        setEntries([fresh, ...loaded]);
        setSelectedId(id);
        recordJournalEntryCount(loaded.length + 1);
        supabase.from("journal_entries").insert({ id, title: pending, content: "" })
          .then(({ error }) => { if (error) console.warn("addEntry (prompt):", error); });
        return;
      }
      setEntries(loaded);
      if (loaded.length > 0) setSelectedId(loaded[0].id);
    })();
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    // Persist the final position/size once, on drop — not on every mousemove
    // pixel (that would flood Supabase; local state during the drag itself
    // stays purely in-memory via updateAttachmentPosition/Size below).
    const handleGlobalMouseUp = () => {
      const entry = entries.find((e) => e.id === selectedId);
      if (draggingId) {
        const att = entry?.attachments.find((a) => a.id === draggingId);
        if (att) {
          supabase.from("journal_attachments").update({ x: att.x, y: att.y }).eq("id", att.id)
            .then(({ error }) => { if (error) console.warn("attachment move:", error); });
        }
      }
      if (resizingId) {
        const att = entry?.attachments.find((a) => a.id === resizingId);
        if (att) {
          supabase.from("journal_attachments").update({ width: att.width }).eq("id", att.id)
            .then(({ error }) => { if (error) console.warn("attachment resize:", error); });
        }
      }
      setDraggingId(null);
      setResizingId(null);
    };

    const handleGlobalMouseMove = (e: PointerEvent) => {
      if (!paperRef.current) return;
      const paperRect = paperRef.current.getBoundingClientRect();

      if (draggingId) {
        const newX = e.clientX - paperRect.left - dragOffset.x;
        const newY = e.clientY - paperRect.top - dragOffset.y;
        updateAttachmentPosition(draggingId, newX, newY);
      }

      if (resizingId && selectedId) {
        const activeEntry = entries.find((e) => e.id === selectedId);
        const att = activeEntry?.attachments.find((a) => a.id === resizingId);
        if (att) {
          const newWidth = Math.max(50, e.clientX - paperRect.left - att.x);
          updateAttachmentSize(resizingId, newWidth);
        }
      }
    };

    if (draggingId || resizingId) {
      window.addEventListener("pointermove", handleGlobalMouseMove);
      window.addEventListener("pointerup", handleGlobalMouseUp);
    }
    return () => {
      window.removeEventListener("pointermove", handleGlobalMouseMove);
      window.removeEventListener("pointerup", handleGlobalMouseUp);
    };
  }, [draggingId, resizingId, dragOffset, entries, selectedId]);

  const activeEntry = entries.find((e) => e.id === selectedId);

  const updateAttachmentPosition = (attachId: string, x: number, y: number) => {
    if (!selectedId) return;
    setEntries((prev) =>
      prev.map((ent) =>
        ent.id === selectedId
          ? {
              ...ent,
              attachments: ent.attachments.map((att) =>
                att.id === attachId ? { ...att, x, y } : att,
              ),
            }
          : ent,
      ),
    );
  };

  const updateAttachmentSize = (attachId: string, width: number) => {
    if (!selectedId) return;
    setEntries((prev) =>
      prev.map((ent) =>
        ent.id === selectedId
          ? {
              ...ent,
              attachments: ent.attachments.map((att) =>
                att.id === attachId ? { ...att, width } : att,
              ),
            }
          : ent,
      ),
    );
  };

  const addAttachment = (src: string) => {
    if (!activeEntry) return;
    const newAtt: Attachment = {
      id: crypto.randomUUID(),
      src,
      x: 100 + Math.random() * 50,
      y: 100 + Math.random() * 50,
      width: 150,
      rotation: Math.random() * 10 - 5,
    };
    updateEntry("attachments", [...activeEntry.attachments, newAtt]);
    setIsStickerDrawerOpen(false);
    supabase.from("journal_attachments").insert({
      id: newAtt.id,
      entry_id: activeEntry.id,
      src: newAtt.src,
      x: newAtt.x,
      y: newAtt.y,
      width: newAtt.width,
      rotation: newAtt.rotation,
    }).then(({ error }) => { if (error) console.warn("addAttachment:", error); });
  };

  const handleDragStart = (e: RPointerEvent, att: Attachment) => {
    e.preventDefault();
    if (paperRef.current) {
      const paperRect = paperRef.current.getBoundingClientRect();
      setDragOffset({
        x: e.clientX - paperRect.left - att.x,
        y: e.clientY - paperRect.top - att.y,
      });
      setDraggingId(att.id);
    }
  };

  const handleResizeStart = (e: RPointerEvent, attId: string) => {
    e.preventDefault();
    e.stopPropagation();
    setResizingId(attId);
  };

  const handleManualSave = () => {
    flushPendingSave();
    setIsSaving(true);
    setTimeout(() => setIsSaving(false), 1500);
  };

  const addEntry = () => {
    const id = crypto.randomUUID();
    const newEntry: NoteEntry = {
      id,
      title: "",
      content: "",
      createdAt: Date.now(),
      attachments: [],
    };
    setEntries([newEntry, ...entries]);
    selectEntry(id);
    recordJournalEntryCount(entries.length + 1);
    supabase.from("journal_entries").insert({ id, title: "", content: "" })
      .then(({ error }) => { if (error) console.warn("addEntry:", error); });
  };

  const updateEntry = <K extends keyof NoteEntry>(field: K, value: NoteEntry[K]) => {
    if (!selectedId) return;
    setEntries(
      entries.map((ent) =>
        ent.id === selectedId ? { ...ent, [field]: value } : ent,
      ),
    );
  };

  const deleteEntry = (id: string) => {
    const newEntries = entries.filter((ent) => ent.id !== id);
    setEntries(newEntries);
    if (selectedId === id)
      selectEntry(newEntries.length > 0 ? newEntries[0].id : null);
    supabase.from("journal_entries").delete().eq("id", id)
      .then(({ error }) => { if (error) console.warn("deleteEntry:", error); });
  };

  const removeAttachment = (attId: string) => {
    if (activeEntry) {
      updateEntry(
        "attachments",
        activeEntry.attachments.filter((a) => a.id !== attId),
      );
      supabase.from("journal_attachments").delete().eq("id", attId)
        .then(({ error }) => { if (error) console.warn("removeAttachment:", error); });
    }
  };

  const handleFileUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => addAttachment(reader.result as string);
      reader.readAsDataURL(file);
    }
  };


  return (
    <Box w="100%">
      <SectionHeader
        title="Pages" icon="closed_journal"
        meta={`${entries.length} ${entries.length === 1 ? "page" : "pages"} · ${saveState === "pending" ? "saving…" : "saved to the cloud"}`}
      />

      <Box display="flex" gap="22px" alignItems="flex-start" flexWrap="wrap">
        {/* 1️⃣ LEFT SIDEBAR — Entries */}
        <Box w={{ base: "100%", lg: "300px" }} flexShrink={0}>
          <SoftSpaceCard icon="ui_journal" tone="pink" title="Pages" subtitle="Newest first">
            <SoftButton icon="ui_plus" size="sm" block onClick={addEntry} style={{ marginBottom: 12 }}>New page</SoftButton>

            <Box display="flex" flexDirection="column" gap="10px">
              {entries.length === 0 && <EmptyState icon="closed_journal" size={32} title="No pages yet" text="Your first page is one tap away." />}
              {entries.map((ent) => {
                const isSelected = selectedId === ent.id;
                const preview = ent.content.trim()
                  ? ent.content.slice(0, 64) + (ent.content.length > 64 ? "…" : "")
                  : "No content yet...";
                return (
                  <Box
                    key={ent.id}
                    as="button"
                    textAlign="left"
                    w="100%"
                    aria-current={isSelected || undefined}
                    onClick={() => selectEntry(ent.id)}
                    cursor="pointer"
                    padding="13px 14px"
                    borderRadius="16px"
                    bg={isSelected ? "var(--ss-pink-50)" : "var(--ss-paper-2)"}
                    border="2px solid"
                    borderColor={isSelected ? "var(--ss-line-ink)" : "var(--ss-line)"}
                    boxShadow={isSelected ? "0 3px 0 var(--ss-line-ink)" : "none"}
                  >
                    <Box display="flex" alignItems="baseline" justifyContent="space-between" gap="8px">
                      <Text
                        fontSize="13.5px"
                        fontWeight="800"
                        color="var(--ss-ink)"
                        overflow="hidden"
                        textOverflow="ellipsis"
                        whiteSpace="nowrap"
                      >
                        {ent.title || "Untitled"}
                      </Text>
                      <Text fontSize="10px" fontWeight="700" color="var(--ss-ink-4)" flexShrink={0}>
                        {fmtDate(ent.createdAt)}
                      </Text>
                    </Box>
                    <Text
                      fontSize="11.5px"
                      fontWeight="600"
                      color="var(--ss-ink-3)"
                      mt="4px"
                      overflow="hidden"
                      textOverflow="ellipsis"
                      whiteSpace="nowrap"
                    >
                      {preview}
                    </Text>
                  </Box>
                );
              })}
            </Box>
          </SoftSpaceCard>
        </Box>

        {/* 2️⃣ RIGHT MAIN PANEL */}
        <Box
          flex="1"
          minW="0"
          bg="var(--ss-paper)"
          border="2px solid var(--ss-line-2)"
          borderRadius="var(--ss-r-lg)"
          boxShadow="var(--ss-shadow)"
          overflow="hidden"
        >
          {activeEntry ? (
            <>
              {/* washi tape strip */}
              <Box
                h="12px"
                style={{
                  backgroundImage:
                    "repeating-linear-gradient(90deg,var(--ss-pink) 0 18px,var(--ss-yellow-50) 18px 36px)",
                }}
              />

              <Box padding="28px 34px 34px">
                <Box display="flex" alignItems="flex-start" justifyContent="space-between" gap="12px">
                  <Input
                    value={activeEntry.title}
                    onChange={(e) => {
                      updateEntry("title", e.target.value);
                      scheduleTextSave(activeEntry.id, "title", e.target.value);
                    }}
                    placeholder="Untitled story…"
                    aria-label="Entry title"
                    fontFamily="var(--ss-font-display)"
                    fontSize="40px"
                    color="var(--ss-ink)"
                    border="none"
                    outline="none"
                    p="0"
                    h="auto"
                    _focus={{ boxShadow: "none" }}
                    bg="transparent"
                  />
                  <IconButton
                    aria-label="Delete entry"
                    variant="ghost"
                    onClick={() => setConfirmDelete(activeEntry.id)}
                    color="var(--ss-ink-4)"
                    _hover={{ color: "var(--ss-pink-ink)", bg: "var(--ss-pink-50)" }}
                    flexShrink={0}
                  >
                    <Trash2 size={18} />
                  </IconButton>
                </Box>
                <Text fontSize="11.5px" fontWeight="700" color="var(--ss-ink-4)">
                  {fmtDate(activeEntry.createdAt)}
                </Text>

                {/* 📝 CANVAS — lined paper, drag/resize logic untouched */}
                <Box
                  ref={paperRef}
                  position="relative"
                  overflow="hidden"
                  mt="18px"
                  padding="18px 20px"
                  borderRadius="16px"
                  border="2px solid var(--ss-paper-2)"
                  minH="260px"
                  style={{
                    backgroundImage:
                      "repeating-linear-gradient(var(--ss-paper) 0 31px,var(--ss-line) 31px 32px)",
                  }}
                >
                  <Textarea
                    h="100%"
                    minH="220px"
                    w="100%"
                    resize="none"
                    border="none"
                    outline="none"
                    fontSize="15px"
                    fontWeight="600"
                    lineHeight="32px"
                    color="var(--ss-ink)"
                    bg="transparent"
                    p="0"
                    _focus={{ boxShadow: "none" }}
                    placeholder="Start writing…"
                    aria-label="Entry text"
                    value={activeEntry.content}
                    onChange={(e) => {
                      updateEntry("content", e.target.value);
                      scheduleTextSave(activeEntry.id, "content", e.target.value);
                    }}
                    position="relative"
                    zIndex={1}
                  />

                  {activeEntry.attachments.map((att) => (
                    <Box
                      key={att.id}
                      position="absolute"
                      left={`${att.x}px`}
                      top={`${att.y}px`}
                      width={`${att.width}px`}
                      transform={`rotate(${att.rotation}deg)`}
                      cursor={draggingId === att.id ? "grabbing" : "grab"}
                      zIndex={10}
                      onPointerDown={(e) => handleDragStart(e, att)}
                      style={{ touchAction: "none" }}
                      className="group ss-att"
                    >
                      <Image
                        src={att.src}
                        w="100%"
                        h="auto"
                        draggable={false}
                        pointerEvents="none"
                        filter="drop-shadow(0px 4px 6px rgba(0,0,0,0.1))"
                      />
                      <IconButton
                        aria-label="Remove"
                        size="xs"
                        rounded="full"
                        position="absolute"
                        top="-10px"
                        right="-10px"
                        opacity={0}
                        bg="var(--ss-pink-ink)"
                        color="var(--ss-ink)"
                        _hover={{ bg: "var(--ss-pink-ink)" }}
                        _groupHover={{ opacity: 1 }}
                        className="ss-att__ctrl"
                        onPointerDown={(e) => e.stopPropagation()}
                        onClick={(e) => {
                          e.stopPropagation();
                          removeAttachment(att.id);
                        }}
                      >
                        <X size={12} />
                      </IconButton>

                      <Box
                        position="absolute"
                        bottom="-6px"
                        right="-6px"
                        w="16px"
                        h="16px"
                        bg="var(--ss-lavender-ink)"
                        borderRadius="full"
                        border="2px solid var(--ss-paper)"
                        cursor="nwse-resize"
                        opacity={0}
                        _groupHover={{ opacity: 1 }}
                        className="ss-att__ctrl"
                        style={{ touchAction: "none" }}
                        onPointerDown={(e) => handleResizeStart(e, att.id)}
                        zIndex={30}
                      />
                    </Box>
                  ))}
                </Box>

                {/* 🛠️ ACTION PILLS */}
                <Box display="flex" gap="12px" mt="18px" flexWrap="wrap">
                  <input
                    type="file"
                    ref={fileInputRef}
                    hidden
                    onChange={handleFileUpload}
                    accept="image/*"
                  />
                  <SoftButton variant="secondary" size="sm" icon="camera" onClick={() => fileInputRef.current?.click()}>Add photo</SoftButton>
                  <SoftButton variant="secondary" size="sm" icon="ribbon_bow" aria-expanded={isStickerDrawerOpen} onClick={() => setIsStickerDrawerOpen((prev) => !prev)}>Stickers</SoftButton>
                  <SoftButton size="sm" icon="heart" onClick={handleManualSave}>{isSaving ? "Saved!" : "Save page"}</SoftButton>
                  <span className="ss-savestate" aria-live="polite">{saveState === "pending" ? "Saving…" : saveState === "saved" ? "All changes saved" : ""}</span>
                </Box>
              </Box>

              {/* 🎒 STICKER DRAWER — inline, pack ⇄ sticker navigation untouched */}
              {isStickerDrawerOpen && (
                <Box borderTop="3px dotted var(--ss-line)" padding="16px 34px 22px">
                  <Box display="flex" alignItems="center" justifyContent="space-between" mb="12px">
                    <Text fontSize="10.5px" fontWeight="800" letterSpacing="2px" color="var(--ss-pink-ink)">
                      {selectedPackId ? "CHOOSE STICKER" : "STICKER DRAWER"}
                    </Text>
                    {selectedPackId && (
                      <IconButton
                        aria-label="Back"
                        variant="ghost"
                        size="sm"
                        color="var(--ss-pink-ink)"
                        onClick={() => setSelectedPackId(null)}
                      >
                        <ArrowLeft size={16} />
                      </IconButton>
                    )}
                  </Box>

                  {!selectedPackId ? (
                    <Box display="flex" flexWrap="wrap" gap="12px">
                      {stickerPacks.map((pack) => (
                        <Box
                          key={pack.id}
                          as="button"
                          onClick={() => setSelectedPackId(pack.id)}
                          w="96px"
                          padding="10px"
                          borderRadius="16px"
                          bg="var(--ss-paper-2)"
                          border="2px solid var(--ss-paper-2)"
                          textAlign="center"
                        >
                          <Image
                            src={`/stickers/${pack.folder}/${pack.files[0]}`}
                            boxSize="48px"
                            mx="auto"
                            objectFit="contain"
                            draggable={false}
                          />
                          <Text fontSize="10.5px" fontWeight="800" color="var(--ss-ink-3)" mt="6px">
                            {pack.name}
                          </Text>
                        </Box>
                      ))}
                    </Box>
                  ) : (
                    <Box display="flex" flexWrap="wrap" gap="12px">
                      {stickerPacks
                        .find((p) => p.id === selectedPackId)
                        ?.files.map((file, i) => {
                          const folder = stickerPacks.find((p) => p.id === selectedPackId)?.folder;
                          return (
                            <Box
                              key={i}
                              as="button"
                              onClick={() => addAttachment(`/stickers/${folder}/${file}`)}
                              w="96px"
                              padding="10px"
                              borderRadius="16px"
                              bg="var(--ss-paper-2)"
                              border="2px solid var(--ss-paper-2)"
                              textAlign="center"
                            >
                              <Image
                                src={`/stickers/${folder}/${file}`}
                                boxSize="48px"
                                mx="auto"
                                objectFit="contain"
                                draggable={false}
                              />
                            </Box>
                          );
                        })}
                    </Box>
                  )}
                </Box>
              )}
            </>
          ) : (
            <Box padding="40px 24px">
              <EmptyState icon="open_book" size={64} title="A fresh notebook" text="Write about your day, paste a photo, add a sticker or two."
                action={<SoftButton icon="ui_plus" onClick={addEntry} style={{ marginTop: 8 }}>Create first page</SoftButton>} />
            </Box>
          )}
        </Box>
      </Box>

      <Modal open={!!confirmDelete} onClose={() => setConfirmDelete(null)} label="Delete this page?">
        <div style={{ padding: 22, textAlign: "center" }}>
          <PixelIcon name="closed_journal" size={48} />
          <h3 className="ss-card__title" style={{ marginTop: 8 }}>Delete this page?</h3>
          <p style={{ color: "var(--ss-ink-2)", fontWeight: 600, margin: "8px 0 18px" }}>
            “{entries.find((e) => e.id === confirmDelete)?.title || "Untitled"}” and its stickers will be gone for good.
          </p>
          <div style={{ display: "flex", gap: 10, justifyContent: "center" }}>
            <SoftButton variant="secondary" onClick={() => setConfirmDelete(null)}>Keep it</SoftButton>
            <SoftButton variant="danger" onClick={() => { if (confirmDelete) deleteEntry(confirmDelete); setConfirmDelete(null); }}>Delete page</SoftButton>
          </div>
        </div>
      </Modal>
    </Box>
  );
};

export default Notebook;
