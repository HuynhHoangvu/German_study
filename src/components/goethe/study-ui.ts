import type { CSSProperties } from "react";
import bgTopics from "./bg-topics.json";

export const hasBg = (topic?: string) => !!topic && (bgTopics as string[]).includes(topic);

// Ảnh nền theo chủ đề (public/bg/<chủ đề>.jpg), không có thì dùng ảnh chung. Lớp trắng mờ ở giữa giữ chữ tối dễ đọc.
export const landscapeFor = (topic?: string): CSSProperties => ({
  color: "#14532d",
  textShadow: "0 0 10px #fff, 0 0 4px #fff",
  backgroundColor: "#cdeaf3",
  backgroundImage: ["radial-gradient(ellipse 70% 55% at 50% 50%, rgba(255,255,255,0.62), rgba(255,255,255,0) 100%)", hasBg(topic) && "url(/bg/" + topic + ".jpg)", "url(/study-bg.jpg)"].filter(Boolean).join(","),
  backgroundSize: "cover",
  backgroundPosition: "center",
});

export const landscape = landscapeFor();
