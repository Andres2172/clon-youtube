import Navbar from "@/components/Navbar";
import VideoGrid from "@/components/VideoGrid";

export default function Home() {
  return (
    <div className="bg-black min-h-screen text-white">
      <Navbar />
      <main className="pt-20 px-4">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-2xl font-bold mb-6">Inicio</h1>
          <VideoGrid />
        </div>
      </main>
    </div>
  );
}
