import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      { source: "/goethe-b2", destination: "/flashcard", permanent: false },
      { source: "/de-thi", destination: "/goethe-b2/de-thi", permanent: false },
      { source: "/de-thi/umwelt", destination: "/goethe-b2/de-thi/umwelt-01", permanent: false },
      { source: "/de-thi/arbeit", destination: "/goethe-b2/de-thi/arbeit-03", permanent: false },
    ];
  },
};

export default nextConfig;
