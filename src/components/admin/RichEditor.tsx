"use client";

import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import Placeholder from "@tiptap/extension-placeholder";
import Link from "@tiptap/extension-link";
import Image from "@tiptap/extension-image";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  Bold,
  Italic,
  Underline as UnderlineIcon,
  Heading1,
  Heading2,
  Heading3,
  Quote,
  Code2,
  List,
  ListOrdered,
  Link as LinkIcon,
  Minus,
  Undo2,
  Redo2,
  ImageIcon,
  Loader2,
} from "lucide-react";
import { media as mediaApi } from "@/lib/api";
import Toast from "@/components/ui/Toast";

interface RichEditorProps {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
}

function ToolbarBtn({
  onClick,
  active,
  title,
  children,
}: {
  onClick: () => void;
  active?: boolean;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onMouseDown={(e) => {
        e.preventDefault();
        onClick();
      }}
      title={title}
      className={`p-1.5 rounded-lg transition-colors text-[13px] ${
        active
          ? "bg-brand-500/20 text-brand-400"
          : "text-white/40 hover:text-white hover:bg-white/5"
      }`}
    >
      {children}
    </button>
  );
}

function Sep() {
  return <div className="w-px h-4 bg-white/10 mx-1 flex-shrink-0" />;
}

export default function RichEditor({
  value,
  onChange,
  placeholder = "Write your story…",
}: RichEditorProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");

  const editor = useEditor({
    extensions: [
      StarterKit,
      Underline,
      Link.configure({ openOnClick: false, HTMLAttributes: { rel: "noopener noreferrer" } }),
      Image.configure({ inline: false, allowBase64: false }),
      Placeholder.configure({ placeholder }),
    ],
    content: value || "",
    onUpdate({ editor }) {
      onChange(editor.getHTML());
    },
    editorProps: {
      attributes: { class: "focus:outline-none" },
    },
    immediatelyRender: false,
  });

  useEffect(() => {
    if (!editor || editor.isDestroyed) return;
    const current = editor.getHTML();
    if (value !== current && value !== undefined) {
      editor.commands.setContent(value || "");
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  const handleImageFile = useCallback(
    async (file: File) => {
      setUploadError("");
      setUploading(true);
      try {
        const { url } = await mediaApi.upload(file);
        editor?.chain().focus().setImage({ src: url, alt: file.name }).run();
      } catch (err: any) {
        setUploadError(err.message ?? "Upload failed");
      } finally {
        setUploading(false);
        if (fileInputRef.current) fileInputRef.current.value = "";
      }
    },
    [editor]
  );

  const addLink = useCallback(() => {
    const prev = editor?.getAttributes("link").href ?? "";
    const url = window.prompt("URL", prev);
    if (url === null) return;
    if (url === "") {
      editor?.chain().focus().unsetLink().run();
    } else {
      editor?.chain().focus().setLink({ href: url }).run();
    }
  }, [editor]);

  if (!editor) return null;

  const e = editor;

  return (
    <div className="border border-white/10 rounded-xl overflow-hidden bg-dark-600">
      {/* ── Toolbar ─────────────────────────────────────────────── */}
      <div className="flex items-center gap-0.5 px-3 py-2 border-b border-white/10 flex-wrap bg-dark-700">
        {/* History */}
        <ToolbarBtn onClick={() => e.chain().focus().undo().run()} title="Undo (⌘Z)">
          <Undo2 size={14} />
        </ToolbarBtn>
        <ToolbarBtn onClick={() => e.chain().focus().redo().run()} title="Redo (⌘⇧Z)">
          <Redo2 size={14} />
        </ToolbarBtn>

        <Sep />

        {/* Inline marks */}
        <ToolbarBtn onClick={() => e.chain().focus().toggleBold().run()} active={e.isActive("bold")} title="Bold (⌘B)">
          <Bold size={14} />
        </ToolbarBtn>
        <ToolbarBtn onClick={() => e.chain().focus().toggleItalic().run()} active={e.isActive("italic")} title="Italic (⌘I)">
          <Italic size={14} />
        </ToolbarBtn>
        <ToolbarBtn onClick={() => e.chain().focus().toggleUnderline().run()} active={e.isActive("underline")} title="Underline (⌘U)">
          <UnderlineIcon size={14} />
        </ToolbarBtn>

        <Sep />

        {/* Headings */}
        <ToolbarBtn onClick={() => e.chain().focus().toggleHeading({ level: 1 }).run()} active={e.isActive("heading", { level: 1 })} title="Heading 1">
          <Heading1 size={14} />
        </ToolbarBtn>
        <ToolbarBtn onClick={() => e.chain().focus().toggleHeading({ level: 2 }).run()} active={e.isActive("heading", { level: 2 })} title="Heading 2">
          <Heading2 size={14} />
        </ToolbarBtn>
        <ToolbarBtn onClick={() => e.chain().focus().toggleHeading({ level: 3 }).run()} active={e.isActive("heading", { level: 3 })} title="Heading 3">
          <Heading3 size={14} />
        </ToolbarBtn>

        <Sep />

        {/* Block types */}
        <ToolbarBtn onClick={() => e.chain().focus().toggleBlockquote().run()} active={e.isActive("blockquote")} title="Blockquote">
          <Quote size={14} />
        </ToolbarBtn>
        <ToolbarBtn onClick={() => e.chain().focus().toggleCodeBlock().run()} active={e.isActive("codeBlock")} title="Code Block">
          <Code2 size={14} />
        </ToolbarBtn>

        <Sep />

        {/* Lists */}
        <ToolbarBtn onClick={() => e.chain().focus().toggleBulletList().run()} active={e.isActive("bulletList")} title="Bullet List">
          <List size={14} />
        </ToolbarBtn>
        <ToolbarBtn onClick={() => e.chain().focus().toggleOrderedList().run()} active={e.isActive("orderedList")} title="Numbered List">
          <ListOrdered size={14} />
        </ToolbarBtn>

        <Sep />

        {/* Link + HR */}
        <ToolbarBtn onClick={addLink} active={e.isActive("link")} title="Insert / Edit Link">
          <LinkIcon size={14} />
        </ToolbarBtn>
        <ToolbarBtn onClick={() => e.chain().focus().setHorizontalRule().run()} title="Horizontal Rule">
          <Minus size={14} />
        </ToolbarBtn>

        <Sep />

        {/* Image upload */}
        <button
          type="button"
          disabled={uploading}
          title="Upload image"
          onMouseDown={(ev) => { ev.preventDefault(); fileInputRef.current?.click(); }}
          className="p-1.5 rounded-lg transition-colors text-white/40 hover:text-white hover:bg-white/5 disabled:opacity-40"
        >
          {uploading ? <Loader2 size={14} className="animate-spin" /> : <ImageIcon size={14} />}
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(ev) => {
            const f = ev.target.files?.[0];
            if (f) handleImageFile(f);
          }}
        />
      </div>
      <Toast message={uploadError} onClose={() => setUploadError("")} />

      {/* ── Editor area ─────────────────────────────────────────── */}
      <div className="px-5 py-4 min-h-[280px]">
        <EditorContent editor={editor} />
      </div>
    </div>
  );
}
