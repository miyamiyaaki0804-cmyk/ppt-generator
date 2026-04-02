"use client";

import { useState, useCallback } from "react";
import { Language, GenerateStep } from "@/lib/types";

export interface FormState {
  topic: string;
  details: string;
  language: Language;
  numSlides: number;
  referenceUrls: string[];
  files: File[];
  step: GenerateStep;
  error: string | null;
  downloadUrl: string | null;
  downloadFilename: string;
}

const initialState: FormState = {
  topic: "",
  details: "",
  language: "en",
  numSlides: 10,
  referenceUrls: [""],
  files: [],
  step: "idle",
  error: null,
  downloadUrl: null,
  downloadFilename: "presentation.pptx",
};

export function useGenerateForm() {
  const [state, setState] = useState<FormState>(initialState);

  const setField = useCallback(
    <K extends keyof FormState>(key: K, value: FormState[K]) => {
      setState((s) => ({ ...s, [key]: value }));
    },
    []
  );

  const addRefUrl = useCallback(() => {
    setState((s) => ({ ...s, referenceUrls: [...s.referenceUrls, ""] }));
  }, []);

  const removeRefUrl = useCallback((index: number) => {
    setState((s) => ({
      ...s,
      referenceUrls: s.referenceUrls.filter((_, i) => i !== index),
    }));
  }, []);

  const setRefUrl = useCallback((index: number, value: string) => {
    setState((s) => {
      const updated = [...s.referenceUrls];
      updated[index] = value;
      return { ...s, referenceUrls: updated };
    });
  }, []);

  const addFiles = useCallback((newFiles: File[]) => {
    setState((s) => {
      const existing = new Set(s.files.map((f) => f.name));
      const toAdd = newFiles.filter((f) => !existing.has(f.name));
      return { ...s, files: [...s.files, ...toAdd] };
    });
  }, []);

  const removeFile = useCallback((name: string) => {
    setState((s) => ({ ...s, files: s.files.filter((f) => f.name !== name) }));
  }, []);

  const reset = useCallback(() => {
    setState(initialState);
  }, []);

  const submit = useCallback(async () => {
    if (!state.topic.trim()) return;

    // Revoke previous object URL
    if (state.downloadUrl) {
      URL.revokeObjectURL(state.downloadUrl);
    }

    setState((s) => ({ ...s, step: "uploading", error: null, downloadUrl: null }));

    try {
      const fd = new FormData();
      fd.append("topic", state.topic.trim());
      fd.append("details", state.details.trim());
      fd.append("language", state.language);
      fd.append("numSlides", String(state.numSlides));
      fd.append(
        "referenceUrls",
        JSON.stringify(state.referenceUrls.filter((u) => u.trim()))
      );
      state.files.forEach((f) => fd.append("files", f));

      setState((s) => ({ ...s, step: "ai" }));

      const res = await fetch("/api/generate", { method: "POST", body: fd });

      setState((s) => ({ ...s, step: "pptx" }));

      if (!res.ok) {
        const errData = await res.json().catch(() => ({ error: "Unknown server error" }));
        throw new Error(errData.error ?? "Generation failed");
      }

      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const slug = state.topic
        .toLowerCase()
        .replace(/[^a-z0-9\u3040-\u9fff]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .slice(0, 60);
      const filename = `${slug || "presentation"}.pptx`;

      setState((s) => ({ ...s, step: "done", downloadUrl: url, downloadFilename: filename }));
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Unexpected error";
      setState((s) => ({ ...s, step: "error", error: message }));
    }
  }, [state]);

  return {
    state,
    setField,
    addRefUrl,
    removeRefUrl,
    setRefUrl,
    addFiles,
    removeFile,
    reset,
    submit,
  };
}
