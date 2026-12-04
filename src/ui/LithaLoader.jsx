// Litha Espresso coffee loader (challenge "Litha Coffee Loading"), from our npm package litha-loader.
// Used as the Suspense fallback while a large part of the museum downloads: the 3D city, the Chrono Casino,
// the Sport Lab. Fast (cached) loads show nothing: the package waits 200 ms before brewing.
import { CoffeeLoaderFallback } from "litha-loader/react";
import { useMuseum } from "../state/MuseumProvider";

export default function LithaLoader({ title, drink = "espresso" }) {
  const { lang } = useMuseum();
  return <CoffeeLoaderFallback lang={lang} drink={drink} title={title} />;
}
