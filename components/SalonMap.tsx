import { SALON, mapEmbedUrl } from "@/lib/salon";

export function SalonMap({ className = "" }: { className?: string }) {
  return (
    <div className={("map live " + className).trim()}>
      <iframe src={mapEmbedUrl} title={"Map: " + SALON.mapQuery} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
    </div>
  );
}
