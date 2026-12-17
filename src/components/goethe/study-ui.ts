import type { CSSProperties } from "react";

// Ảnh phong cảnh Alps (public/study-bg.jpg, tạo bằng công cụ tạo ảnh). Lớp trắng mờ ở giữa giữ chữ tối luôn dễ đọc.
export const landscape: CSSProperties = {
  color: "#14532d",
  backgroundColor: "#cdeaf3",
  backgroundImage: "radial-gradient(ellipse 70% 55% at 50% 50%, rgba(255,255,255,0.62), rgba(255,255,255,0) 100%), url(/study-bg.jpg)",
  backgroundSize: "cover",
  backgroundPosition: "center",
};
