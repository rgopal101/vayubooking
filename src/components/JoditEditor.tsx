import { forwardRef, useEffect, useRef } from "react";
import { Jodit } from "jodit/esm/index.js";
import "jodit/esm/plugins/all.js";
import "jodit/es2021/jodit.min.css";
import type { Config } from "jodit/esm/config";
import type { DeepPartial } from "jodit/esm/types";
import type { IJodit } from "jodit/esm/types/jodit";

interface JoditEditorProps {
  className?: string;
  config?: DeepPartial<Config>;
  id?: string;
  name?: string;
  onBlur?: (value: string, event: MouseEvent) => void;
  onChange?: (value: string) => void;
  tabIndex?: number;
  value?: string;
  editorRef?: (editor: IJodit) => void;
}

function usePrevious(value: string) {
  const ref = useRef("");
  useEffect(() => {
    ref.current = value;
  }, [value]);
  return ref.current;
}

const JoditEditor = forwardRef<IJodit, JoditEditorProps>(function JoditEditor(
  { className, config, id, name, onBlur, onChange, tabIndex, value, editorRef },
  ref,
) {
  const textAreaRef = useRef<HTMLTextAreaElement>(null);
  const joditRef = useRef<IJodit | null>(null);
  const previousClassName = usePrevious(className ?? "");

  useEffect(() => {
    const element = textAreaRef.current;
    if (!element) return;

    const editor = Jodit.make(element, config);
    editor.container.setAttribute("data-testid", "jodit-ready");
    joditRef.current = editor;
    editorRef?.(editor);

    return () => {
      if (editor.isReady) {
        editor.destruct();
      } else {
        editor.waitForReady().then((instance) => instance.destruct());
      }
    };
  }, [config, editorRef]);

  useEffect(() => {
    if (!ref) return;
    if (typeof ref === "function") ref(joditRef.current);
    else ref.current = joditRef.current;
  }, [ref]);

  useEffect(() => {
    const classList = joditRef.current?.container?.classList;
    if (!classList) return;

    if (previousClassName !== className) {
      previousClassName.split(/\s+/).filter(Boolean).forEach((name) => classList.remove(name));
    }
    className?.split(/\s+/).filter(Boolean).forEach((name) => classList.add(name));
  }, [className, previousClassName]);

  useEffect(() => {
    if (joditRef.current?.workplace) {
      joditRef.current.workplace.tabIndex = tabIndex || -1;
    }
  }, [tabIndex]);

  useEffect(() => {
    const editor = joditRef.current;
    if (!editor?.events || (!onBlur && !onChange)) return;

    const blurHandler = (event: MouseEvent) => onBlur?.(editor.value ?? "", event);
    const changeHandler = (nextValue: string) => onChange?.(nextValue);
    editor.events.on("blur", blurHandler).on("change", changeHandler);

    return () => {
      editor.events?.off("blur", blurHandler).off("change", changeHandler);
    };
  }, [onBlur, onChange]);

  useEffect(() => {
    const editor = joditRef.current;
    if (!editor || value === undefined) return;

    const updateValue = () => {
      if (editor.value !== value) editor.value = value;
    };

    if (editor.isReady) updateValue();
    else editor.waitForReady().then(updateValue);
  }, [value]);

  return (
    <div className="jodit-react-container" data-testid="rich-text-editor">
      <textarea defaultValue={value} name={name} id={id} ref={textAreaRef} />
    </div>
  );
});

export default JoditEditor;
