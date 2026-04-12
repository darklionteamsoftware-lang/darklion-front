import { useState, useRef, useEffect } from "react";
import { useParams } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import ShirtViewer3D from "../components/ShirtViewer3D";

import MarcaAgua from "../assets/MarcaAgua.png";

export default function Customize() {
  const { modelo } = useParams();
  // Helper to load from localStorage
  const loadSavedState = () => {
    const saved = localStorage.getItem(`shirt_customization_${modelo}`);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error("Error parsing saved state", e);
      }
    }
    return null;
  };

  const savedData = loadSavedState();

  const [colors, setColors] = useState(
    savedData?.colors || {
      torso: "",
      back: "",
      manga_izquierda: "",
      manga_derecha: "",
      collar: "",
    },
  );

  // players state
  const [players, setPlayers] = useState(
    savedData?.players || [
      {
        id: 1,
        name: "Maduro",
        gender: "I",
        jersey: "2",
        number: 1,
        quantity: 1,
      },
      {
        id: 2,
        name: "Donald",
        gender: "H",
        jersey: "MD",
        number: 2,
        quantity: 2,
      },
      {
        id: 3,
        name: "Sheinbaum",
        gender: "M",
        jersey: "GD",
        number: 3,
        quantity: 3,
      },
      {
        id: 4,
        name: "Amlo",
        gender: "H",
        jersey: "XL",
        number: 21,
        quantity: 4,
      },
      {
        id: 5,
        name: "Fernando",
        gender: "I",
        jersey: "4",
        number: 10,
        quantity: 5,
      },
    ],
  );
  const [visiblePlayerId, setVisiblePlayerId] = useState(
    savedData?.visiblePlayerId !== undefined ? savedData.visiblePlayerId : null,
  );
  const [visiblePlayer, setVisiblePlayer] = useState(null);
  const [nameColor, setNameColor] = useState(
    savedData?.nameColor || "rgb(0, 0, 0)",
  );
  const [nameFont, setNameFont] = useState(savedData?.nameFont || "ARBORIA");
  const [numberColor, setNumberColor] = useState(
    savedData?.numberColor || "rgb(0, 0, 0)",
  );
  const [numberFont, setNumberFont] = useState(
    savedData?.numberFont || "ARBORIA",
  );
  // Estado para el material (Textura)
  const [material, setMaterial] = useState(savedData?.material || "lisa");
  // Estado para el diseño (Estilo visual)
  const [texture, setTexture] = useState(
    savedData?.texture || {
      type: "none",
      active: false,
      primaryColor: "rgb(255, 255, 255)",
      secondaryColor: "rgb(0, 0, 0)",
    },
  );

  // Estado para las zonas donde se aplica el diseño
  const [textureZones, setTextureZones] = useState(
    savedData?.textureZones || {
      frente: true,
      espalda: true,
      cuello: true,
      manga_izquierda: true,
      manga_derecha: true,
    },
  );

  const shirtRef = useRef(null);

  // Persistencia: Guardar datos al cambiar
  useEffect(() => {
    if (!modelo) return;

    const stateToSave = {
      colors,
      nameColor,
      nameFont,
      numberColor,
      numberFont,
      material,
      texture,
      textureZones,
      players,
      visiblePlayerId,
    };
    localStorage.setItem(
      `shirt_customization_${modelo}`,
      JSON.stringify(stateToSave),
    );
  }, [
    colors,
    nameColor,
    nameFont,
    numberColor,
    numberFont,
    material,
    texture,
    textureZones,
    players,
    visiblePlayerId,
    modelo,
  ]);

  let titulo = "";

  switch (modelo) {
    case "cuello-v":
      titulo = "Camisa Cuello V";
      break;
    case "cuello-redondo":
      titulo = "Camisa Cuello Redondo";
      break;
    case "cuello-camisola":
      titulo = "Camisola";
      break;
    case "cuello-tank-top":
      titulo = "Tank Top";
      break;
    default:
      titulo = "Modelo no encontrado";
  }

  return (
    <section className="min-h-screen relative flex flex-col lg:flex-row gap-4 lg:gap-0">
      <aside
        className="absolute inset-0 opacity-30 bg-top bg-cover pointer-events-none"
        style={{
          backgroundImage: `url(${MarcaAgua})`,
        }}
        aria-hidden="true"
      />

      {/* Sidebar */}
      <div className="w-full lg:w-auto lg:flex lg:flex-col lg:items-center lg:justify-center">
        <section className="w-full lg:w-140  lg:sticky lg:top-6 self-start px-4">
          <Sidebar
            colors={colors}
            setColors={setColors}
            modelo={modelo}
            shirtRef={shirtRef}
            visiblePlayerId={visiblePlayerId}
            setVisiblePlayerId={setVisiblePlayerId}
            setVisiblePlayer={setVisiblePlayer}
            nameColor={nameColor}
            setNameColor={setNameColor}
            nameFont={nameFont}
            setNameFont={setNameFont}
            numberColor={numberColor}
            setNumberColor={setNumberColor}
            numberFont={numberFont}
            setNumberFont={setNumberFont}
            material={material}
            setMaterial={setMaterial}
             texture={texture}
            setTexture={setTexture}
            textureZones={textureZones}
            setTextureZones={setTextureZones}
            players={players}
            setPlayers={setPlayers}
          />
        </section>
      </div>

      {/* Modelo 3D */}
      <main className="flex-1 flex flex-col items-center justify-center px-4 space-y-6">
        <h1 className="text-xl md:text-2xl lg:text-2xl font-semibold text-center">
          {titulo}
        </h1>
        <section className="w-full max-w-xs md:max-w-sm lg:w-140 h-80 md:h-96 lg:h-95">
          <ShirtViewer3D
            ref={shirtRef}
            shirtType={modelo}
            colors={colors}
            visiblePlayer={visiblePlayer}
            nameColor={nameColor}
            nameFont={nameFont}
            numberColor={numberColor}
            numberFont={numberFont}
            material={material}
            texture={texture}
            textureZones={textureZones}
          />
        </section>
      </main>
    </section>
  );
}
