"use client";

import { useRef, useState } from "react";
import {
  EditorContent,
  useEditor,
  useEditorState,
  type Editor,
} from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import ImageExtension from "@tiptap/extension-image";
import Placeholder from "@tiptap/extension-placeholder";
import {
  Bold,
  Code,
  Heading2,
  Heading3,
  Italic,
  Link as LinkIcon,
  List,
  ListOrdered,
  Quote,
  Redo2,
  RemoveFormatting,
  Strikethrough,
  Underline,
  Undo2,
  Unlink,
} from "lucide-react";
import { MediaPickerButton } from "@/components/admin/media-picker";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

const EXTENSIONS = [
  StarterKit.configure({
    heading: { levels: [2, 3, 4] },
    link: {
      openOnClick: false,
      autolink: true,
      defaultProtocol: "https",
      HTMLAttributes: { rel: "noopener noreferrer", target: "_blank" },
    },
  }),
  ImageExtension.configure({ inline: false, allowBase64: false }),
  Placeholder.configure({ placeholder: "Write the article content…" }),
];

function ToolButton({
  label,
  active = false,
  disabled = false,
  onClick,
  children,
}: {
  label: string;
  active?: boolean;
  disabled?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={active}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "grid size-8 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-background hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none disabled:pointer-events-none disabled:opacity-40",
        active && "bg-accent text-accent-foreground",
      )}
    >
      {children}
    </button>
  );
}

function Toolbar({
  editor,
  onOpenLink,
}: {
  editor: Editor;
  onOpenLink: () => void;
}) {
  const state = useEditorState({
    editor,
    selector: ({ editor: instance }) => ({
      bold: instance.isActive("bold"),
      italic: instance.isActive("italic"),
      underline: instance.isActive("underline"),
      strike: instance.isActive("strike"),
      h2: instance.isActive("heading", { level: 2 }),
      h3: instance.isActive("heading", { level: 3 }),
      bulletList: instance.isActive("bulletList"),
      orderedList: instance.isActive("orderedList"),
      blockquote: instance.isActive("blockquote"),
      codeBlock: instance.isActive("codeBlock"),
      link: instance.isActive("link"),
      canUndo: instance.can().undo(),
      canRedo: instance.can().redo(),
      chars: instance.getText().length,
    }),
  });

  return (
    <div className="flex flex-wrap items-center gap-1">
      <ToolButton
        label="Undo"
        disabled={!state.canUndo}
        onClick={() => editor.chain().focus().undo().run()}
      >
        <Undo2 aria-hidden className="size-4" />
      </ToolButton>
      <ToolButton
        label="Redo"
        disabled={!state.canRedo}
        onClick={() => editor.chain().focus().redo().run()}
      >
        <Redo2 aria-hidden className="size-4" />
      </ToolButton>
      <span aria-hidden className="mx-1 h-5 w-px bg-border" />
      <ToolButton
        label="Heading 2"
        active={state.h2}
        onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
      >
        <Heading2 aria-hidden className="size-4" />
      </ToolButton>
      <ToolButton
        label="Heading 3"
        active={state.h3}
        onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
      >
        <Heading3 aria-hidden className="size-4" />
      </ToolButton>
      <span aria-hidden className="mx-1 h-5 w-px bg-border" />
      <ToolButton
        label="Bold"
        active={state.bold}
        onClick={() => editor.chain().focus().toggleBold().run()}
      >
        <Bold aria-hidden className="size-4" />
      </ToolButton>
      <ToolButton
        label="Italic"
        active={state.italic}
        onClick={() => editor.chain().focus().toggleItalic().run()}
      >
        <Italic aria-hidden className="size-4" />
      </ToolButton>
      <ToolButton
        label="Underline"
        active={state.underline}
        onClick={() => editor.chain().focus().toggleUnderline().run()}
      >
        <Underline aria-hidden className="size-4" />
      </ToolButton>
      <ToolButton
        label="Strikethrough"
        active={state.strike}
        onClick={() => editor.chain().focus().toggleStrike().run()}
      >
        <Strikethrough aria-hidden className="size-4" />
      </ToolButton>
      <span aria-hidden className="mx-1 h-5 w-px bg-border" />
      <ToolButton
        label="Bullet list"
        active={state.bulletList}
        onClick={() => editor.chain().focus().toggleBulletList().run()}
      >
        <List aria-hidden className="size-4" />
      </ToolButton>
      <ToolButton
        label="Numbered list"
        active={state.orderedList}
        onClick={() => editor.chain().focus().toggleOrderedList().run()}
      >
        <ListOrdered aria-hidden className="size-4" />
      </ToolButton>
      <ToolButton
        label="Blockquote"
        active={state.blockquote}
        onClick={() => editor.chain().focus().toggleBlockquote().run()}
      >
        <Quote aria-hidden className="size-4" />
      </ToolButton>
      <ToolButton
        label="Code block"
        active={state.codeBlock}
        onClick={() => editor.chain().focus().toggleCodeBlock().run()}
      >
        <Code aria-hidden className="size-4" />
      </ToolButton>
      <span aria-hidden className="mx-1 h-5 w-px bg-border" />
      <ToolButton label="Add link" active={state.link} onClick={onOpenLink}>
        <LinkIcon aria-hidden className="size-4" />
      </ToolButton>
      {state.link ? (
        <ToolButton
          label="Remove link"
          onClick={() => editor.chain().focus().extendMarkRange("link").unsetLink().run()}
        >
          <Unlink aria-hidden className="size-4" />
        </ToolButton>
      ) : null}
      <MediaPickerButton
        onSelect={(url) => {
          editor.chain().focus().setImage({ src: url, alt: "" }).run();
        }}
        label="Image"
        className="h-8 gap-1.5 rounded-md px-2 text-xs"
      />
      <span aria-hidden className="mx-1 h-5 w-px bg-border" />
      <ToolButton
        label="Clear formatting"
        onClick={() => editor.chain().focus().unsetAllMarks().clearNodes().run()}
      >
        <RemoveFormatting aria-hidden className="size-4" />
      </ToolButton>
      <span className="ml-auto hidden items-center gap-1 pr-1 font-mono text-[11px] text-muted-foreground sm:flex">
        {state.chars.toLocaleString("en-US")} chars ·{" "}
        {Math.max(1, Math.round(state.chars / 1000))} min read
      </span>
    </div>
  );
}

export function RichTextEditor({
  name = "content",
  initialHtml = "",
  onChange,
  ariaLabel,
}: {
  /** Hidden input name; pass `null` when a parent form renders its own canonical inputs. */
  name?: string | null;
  initialHtml?: string;
  /** Called with the current HTML on every editor update. */
  onChange?: (html: string) => void;
  ariaLabel?: string;
}) {
  const [html, setHtml] = useState(initialHtml);
  const hiddenRef = useRef<HTMLInputElement>(null);
  const [linkOpen, setLinkOpen] = useState(false);
  const [linkUrl, setLinkUrl] = useState("");

  const editor = useEditor({
    extensions: EXTENSIONS,
    content: initialHtml,
    immediatelyRender: false,
    editorProps: {
      attributes: {
        class: "rich-text min-h-[280px] max-w-none px-4 py-4 focus:outline-none",
        "aria-label": ariaLabel ?? "Rich text content",
      },
    },
    onUpdate: ({ editor: instance }) => {
      const next = instance.isEmpty ? "" : instance.getHTML();
      setHtml(next);
      onChange?.(next);
      hiddenRef.current?.dispatchEvent(new Event("input", { bubbles: true }));
    },
  });

  const openLinkDialog = () => {
    if (!editor) return;
    const current = editor.getAttributes("link").href as string | undefined;
    setLinkUrl(current ?? "");
    setLinkOpen(true);
  };

  const applyLink = () => {
    if (!editor) return;
    const url = linkUrl.trim();
    if (url === "") {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
    } else {
      editor.chain().focus().extendMarkRange("link").setLink({ href: url }).run();
    }
    setLinkOpen(false);
  };

  return (
    <>
      <div className="overflow-hidden rounded-xl border border-input bg-background transition-colors focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50">
        <div className="sticky top-0 z-10 flex flex-wrap items-center gap-1 border-b border-border/70 bg-muted/50 p-1.5 backdrop-blur">
          {editor ? (
            <Toolbar editor={editor} onOpenLink={openLinkDialog} />
          ) : (
            <span className="px-2 py-1 text-xs text-muted-foreground">
              Loading editor…
            </span>
          )}
        </div>
        <EditorContent editor={editor} />
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/70 bg-muted/20 px-3 py-2 text-[11px] text-muted-foreground">
          <span>
            {html.length === 0
              ? "Empty content"
              : `${html.length.toLocaleString("en-US")} characters of HTML`}
          </span>
          <span>Formatting is sanitized when saved.</span>
        </div>
        <input
          ref={hiddenRef}
          id={name ?? undefined}
          type="hidden"
          name={name ?? undefined}
          value={html}
          readOnly
        />
      </div>

      <Dialog open={linkOpen} onOpenChange={setLinkOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Link</DialogTitle>
            <DialogDescription>
              Enter a URL (https://… or mailto:…). Leave empty to remove the link.
            </DialogDescription>
          </DialogHeader>
          <form
            onSubmit={(event) => {
              event.preventDefault();
              applyLink();
            }}
            className="space-y-4"
          >
            <div className="space-y-1.5">
              <Label htmlFor="rich-link-url">URL</Label>
              <Input
                id="rich-link-url"
                value={linkUrl}
                onChange={(event) => setLinkUrl(event.target.value)}
                placeholder="https://example.com"
                className="h-10 rounded-lg"
                autoFocus
              />
            </div>
            <DialogFooter>
              <DialogClose asChild>
                <Button type="button" variant="outline" className="h-10 rounded-full px-5">
                  Cancel
                </Button>
              </DialogClose>
              <Button type="submit" className="h-10 rounded-full px-5">
                Apply link
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
