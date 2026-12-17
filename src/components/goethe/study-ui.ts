import type { CSSProperties } from "react";

// Nền phong cảnh vẽ bằng CSS (trời, đồi, hồ), tự thiết kế, chữ luôn tối vì nền luôn sáng.
export const landscape: CSSProperties = {
  color: "#14532d",
  backgroundColor: "#cdeaf3",
  backgroundImage: [
    "radial-gradient(ellipse 60% 22% at 22% 108%, #3f9a5d 0 62%, transparent 63%)",
    "radial-gradient(ellipse 70% 26% at 78% 110%, #2f7f4d 0 62%, transparent 63%)",
    "radial-gradient(ellipse 90% 18% at 50% 92%, #8fcfd8 0 60%, transparent 61%)",
    "radial-gradient(circle at 90% 62%, #ffe39a 0 7%, transparent 7.5%)",
    "linear-gradient(180deg, #bfe3f1 0%, #eaf5e4 70%, #cfe8c6 100%)",
  ].join(","),
};
