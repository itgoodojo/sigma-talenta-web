"use client";

import { useRef, useState } from "react";
import { EditorContent, useEditor, useEditorState } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import {
  Bold,
  Heading2,
  Heading3,
  ImagePlus,
  Italic,
  Link2,
  List,
  ListOrdered,
  Minus,
  Quote,
  Redo2,
  Undo2,
  Unlink,
} from "lucide-react";
import { toast } from "sonner";
import { uploadLibraryFile } from "@/actions/media";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

const ACCEPT = "image/png,image/jpeg,image/webp";

function normalizeUrl(raw: string): string {
  const value = raw.trim();
  if (!value) return "";
  if (/^(https?:\/\/|mailto:|\/|#)/i.test(value)) return value;
  return `https://${value}`;
}

function ToolbarButton({
  onClick,
  active = false,
  disabled = false,
  title,
  children,
}: {
  onClick: () => void;
  active?: boolean;
  disabled?: boolean;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      title={title}
      aria-label={title}
      aria-pressed={active}
      disabled={disabled}
      // Keep the editor selection while clicking toolbar controls.
      onMouseDown={(event) => event.preventDefault()}
      onClick={onClick}
      className={cn(
        "grid size-8 place-items-center rounded-lg text-foreground/75 transition-colors hover:bg-muted hover:text-foreground disabled:pointer-events-none disabled:opacity-40",
        active && "bg-brand/10 text-brand-deep ring-1 ring-brand/30",
      )}
    >
      {children}
    </button>
  );
}

function Separator() {
  return <span aria-hidden className="mx-1 h-5 w-px bg-border" />;
}

/**
 * Tiptap rich-text editor for article bodies. Emits HTML via `onChange` and
 * uploads inline images straight to the media library (R2 in production).
 */
export function RichTextEditor({
  value,
  onChange,
  ariaLabel = "Article content",
}: {
  value: string;
  onChange: (html: string) => void;
  ariaLabel?: string;
}) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [linkOpen, setLinkOpen] = useState(false);
  const [linkUrl, setLinkUrl] = useState("");

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3, 4] },
        link: {
          openOnClick: false,
          autolink: true,
          HTMLAttributes: { rel: "noopener noreferrer", target: "_blank" },
        },
      }),
      Image.configure({ allowBase64: false }),
    ],
    content: value || "<p></p>",
    editorProps: {
      attributes: {
        class: "article-content min-h-[320px] px-4 py-3 focus:outline-none",
        "aria-label": ariaLabel,
      },
    },
    onUpdate: ({ editor: instance }) => {
      onChange(instance.getHTML());
    },
  });

  const state = useEditorState({
    editor,
    selector: (ctx) => {
      const e = ctx.editor;
      return {
        bold: e?.isActive("bold") ?? false,
        italic: e?.isActive("italic") ?? false,
        h2: e?.isActive("heading", { level: 2 }) ?? false,
        h3: e?.isActive("heading", { level: 3 }) ?? false,
        bulletList: e?.isActive("bulletList") ?? false,
        orderedList: e?.isActive("orderedList") ?? false,
        blockquote: e?.isActive("blockquote") ?? false,
        link: e?.isActive("link") ?? false,
        canUndo: e?.can().undo() ?? false,
        canRedo: e?.can().redo() ?? false,
        linkHref: (e?.getAttributes("link")?.href as string | undefined) ?? "",
      };
    },
  });

  async function handleImageFile(file: File | undefined) {
    if (!file || !editor) return;
    setUploadError(null);
    setUploading(true);
    const fd = new FormData();
    fd.append("file", file);
    const res = await uploadLibraryFile(fd);
    setUploading(false);
    if (fileInputRef.current) fileInputRef.current.value = "";
    if (res.error || !res.url) {
      setUploadError(res.error ?? "Image upload failed.");
      return;
    }
    editor.chain().focus().setImage({ src: res.url, alt: file.name }).run();
    toast.success("Image inserted.");
  }

  function openLinkDialog() {
    if (!editor) return;
    setLinkUrl(state?.linkHref ?? "");
    setLinkOpen(true);
  }

  function applyLink() {
    if (!editor) return;
    const href = normalizeUrl(linkUrl);
    if (!href) {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
    } else {
      editor.chain().focus().extendMarkRange("link").setLink({ href }).run();
    }
    setLinkOpen(false);
  }

  function removeLink() {
    if (!editor) return;
    editor.chain().focus().extendMarkRange("link").unsetLink().run();
    setLinkOpen(false);
  }

  return (
    <div className="rounded-xl border border-input bg-background transition-colors focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50">
      <div className="flex flex-wrap items-center gap-0.5 border-b border-border bg-muted/40 px-2 py-1.5">
        <ToolbarButton
          title="Undo"
          disabled={!editor || !state?.canUndo}
          onClick={() => editor?.chain().focus().undo().run()}
        >
          <Undo2 aria-hidden className="size-4" />
        </ToolbarButton>
        <ToolbarButton
          title="Redo"
          disabled={!editor || !state?.canRedo}
          onClick={() => editor?.chain().focus().redo().run()}
        >
          <Redo2 aria-hidden className="size-4" />
        </ToolbarButton>
        <Separator />
        <ToolbarButton
          title="Heading 2"
          active={state?.h2}
          disabled={!editor}
          onClick={() => editor?.chain().focus().toggleHeading({ level: 2 }).run()}
        >
          <Heading2 aria-hidden className="size-4" />
        </ToolbarButton>
        <ToolbarButton
          title="Heading 3"
          active={state?.h3}
          disabled={!editor}
          onClick={() => editor?.chain().focus().toggleHeading({ level: 3 }).run()}
        >
          <Heading3 aria-hidden className="size-4" />
        </ToolbarButton>
        <Separator />
        <ToolbarButton
          title="Bold"
          active={state?.bold}
          disabled={!editor}
          onClick={() => editor?.chain().focus().toggleBold().run()}
        >
          <Bold aria-hidden className="size-4" />
        </ToolbarButton>
        <ToolbarButton
          title="Italic"
          active={state?.italic}
          disabled={!editor}
          onClick={() => editor?.chain().focus().toggleItalic().run()}
        >
          <Italic aria-hidden className="size-4" />
        </ToolbarButton>
        <Separator />
        <ToolbarButton
          title="Bullet list"
          active={state?.bulletList}
          disabled={!editor}
          onClick={() => editor?.chain().focus().toggleBulletList().run()}
        >
          <List aria-hidden className="size-4" />
        </ToolbarButton>
        <ToolbarButton
          title="Numbered list"
          active={state?.orderedList}
          disabled={!editor}
          onClick={() => editor?.chain().focus().toggleOrderedList().run()}
        >
          <ListOrdered aria-hidden className="size-4" />
        </ToolbarButton>
        <ToolbarButton
          title="Quote"
          active={state?.blockquote}
          disabled={!editor}
          onClick={() => editor?.chain().focus().toggleBlockquote().run()}
        >
          <Quote aria-hidden className="size-4" />
        </ToolbarButton>
        <Separator />
        <ToolbarButton
          title="Add link"
          active={state?.link}
          disabled={!editor}
          onClick={openLinkDialog}
        >
          <Link2 aria-hidden className="size-4" />
        </ToolbarButton>
        <ToolbarButton
          title={uploading ? "Uploading image…" : "Insert image"}
          disabled={!editor || uploading}
          onClick={() => fileInputRef.current?.click()}
        >
          <ImagePlus aria-hidden className="size-4" />
        </ToolbarButton>
        <input
          ref={fileInputRef}
          type="file"
          accept={ACCEPT}
          className="sr-only"
          aria-label="Upload image into article content"
          onChange={(event) => {
            void handleImageFile(event.target.files?.[0]);
          }}
        />
        <ToolbarButton
          title="Divider"
          disabled={!editor}
          onClick={() => editor?.chain().focus().setHorizontalRule().run()}
        >
          <Minus aria-hidden className="size-4" />
        </ToolbarButton>
        <ToolbarButton
          title="Clear formatting"
          disabled={!editor}
          onClick={() => editor?.chain().focus().unsetAllMarks().clearNodes().run()}
        >
          <Unlink aria-hidden className="size-4" />
        </ToolbarButton>
        {uploading ? (
          <span className="ml-auto px-2 text-xs text-muted-foreground">
            Uploading image…
          </span>
        ) : null}
      </div>

      {uploadError ? (
        <p role="alert" className="border-b border-destructive/20 bg-destructive/5 px-4 py-2 text-xs text-destructive">
          {uploadError}
        </p>
      ) : null}

      <EditorContent editor={editor} />

      <Dialog open={linkOpen} onOpenChange={setLinkOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Link</DialogTitle>
            <DialogDescription>
              Select text in the editor first, then paste the URL. Leave empty to
              remove the link.
            </DialogDescription>
          </DialogHeader>
          <Input
            value={linkUrl}
            onChange={(event) => setLinkUrl(event.target.value)}
            placeholder="https://example.com or /en/contact"
            aria-label="Link URL"
            className="h-9 rounded-lg"
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                applyLink();
              }
            }}
          />
          <DialogFooter className="gap-2">
            {state?.link ? (
              <Button
                type="button"
                variant="ghost"
                className="h-10 rounded-full px-4 text-destructive"
                onClick={removeLink}
              >
                Remove link
              </Button>
            ) : null}
            <DialogClose asChild>
              <Button type="button" variant="outline" className="h-10 rounded-full px-5">
                Cancel
              </Button>
            </DialogClose>
            <Button
              type="button"
              className="h-10 rounded-full px-5"
              onClick={applyLink}
            >
              Apply link
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
