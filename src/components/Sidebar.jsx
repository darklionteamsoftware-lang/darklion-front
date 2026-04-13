import React, { useState, useEffect } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import {
  ChevronDownIcon,
  SwatchIcon,
  PhotoIcon,
  Square3Stack3DIcon,
  ArrowUpTrayIcon,
  ArrowDownTrayIcon,
  EyeIcon,
} from "@heroicons/react/24/outline";

export default function Sidebar({
  colors,
  setColors,
  modelo: propModelo,
  shirtRef,
  visiblePlayerId,
  setVisiblePlayerId,
  setVisiblePlayer,
  nameColor,
  setNameColor,
  nameFont,
  setNameFont,
  numberColor,
  setNumberColor,
  numberFont,
  setNumberFont,
  material,
  setMaterial,
  texture,
  setTexture,
  textureZones,
  setTextureZones,
  players,
  setPlayers,
}) {
  const navigate = useNavigate();
  const { modelo } = useParams();
  const { state: locationState } = useLocation();
  const currentModelo = propModelo || modelo;

  // design state
  const [fabricType, setFabricType] = useState("");
  // const [design, setDesign] = useState(""); // Ahora viene como prop
  const [teamName, setTeamName] = useState("");
  const [playerNameField, setPlayerNameField] = useState("");
  const [logoUrl, setLogoUrl] = useState("");
  const [selectedField, setSelectedField] = useState(null); // 'team' | 'player' | null
  const [teamFont, setTeamFont] = useState("");
  const [playerFont, setPlayerFont] = useState("");

  // Cargar datos si vienen del estado (al regresar desde SelectedData)
  useEffect(() => {
    if (locationState?.design) {
      const design = locationState.design;
      setFabricType(design.fabricType || "");
      setColors(
        design.colors || {
          torso: "",
          back: "",
          manga_izquierda: "",
          manga_derecha: "",
          collar: "",
        },
      );
      setTeamName(design.teamName || "");
      setPlayerNameField(design.playerName || "");
      setLogoUrl(design.logoUrl || "");
      setTeamFont(design.teamFont || "");
      setPlayerFont(design.playerFont || "");
      if (design.nameColor) setNameColor(design.nameColor);
      if (design.nameFont) setNameFont(design.nameFont);
      if (design.numberColor) setNumberColor(design.numberColor);
      if (design.numberFont) setNumberFont(design.numberFont);
    }

    if (locationState?.players) {
      setPlayers(locationState.players);
    }
  }, [locationState]);

  const handleSave = async () => {
    // Capturar imágenes 3D (frente, atrás, manga izquierda y derecha)
    // Sin mostrar nombre y número del jugador en las imágenes capturadas
    let shirtImage = null;
    let shirtImageBack = null;
    let shirtImageLeftSleeve = null;
    let shirtImageRightSleeve = null;

    if (shirtRef?.current?.captureImageBothSides) {
      try {
        const images = await shirtRef.current.captureImageBothSides(true); // hidePlayerText = true
        // Mapeo correcto de nombres: 3D genera -> 2D espera
        shirtImage = images.frente;
        shirtImageBack = images.atras;
        shirtImageLeftSleeve = images.mangaIzquierda;
        shirtImageRightSleeve = images.mangaDerecha;
      } catch (err) {
        console.error("Error capturando imágenes:", err);
        // Fallback a método antiguo si hay error
        if (shirtRef?.current?.captureImage) {
          shirtImage = await shirtRef.current.captureImage(true); // hidePlayerText = true
        }
      }
    } else if (shirtRef?.current?.captureImage) {
      // Si el nuevo método no está disponible, usar el antiguo
      shirtImage = await shirtRef.current.captureImage(true); // hidePlayerText = true
    }

    const designData = {
      fabricType,
      material,
      colors,
      teamName,
      playerName: playerNameField,
      logoUrl,
      teamFont,
      playerFont,
      nameColor,
      nameFont,
      numberColor,
      numberFont,
      shirtImage, // Vista frontal
      shirtImageBack, // Vista trasera
      shirtImageLeftSleeve, // Manga izquierda
      shirtImageRightSleeve, // Manga derecha
      texture,
      textureZones,
    };
    console.log("Jugadores que se envían desde Sidebar:", players);
    console.log(
      "Jugadores infantiles:",
      players.filter((p) => p.gender === "I"),
    );
    navigate("/datos-seleccionados", {
      state: { design: designData, players, modelo: currentModelo },
    });
  };

  return (
    <aside
      className="
        sticky
        top-24
        left-15
        w-94
        max-h-[calc(100vh-200px)]
        backdrop-blur
        rounded-2xl
        shadow-xl
        p-5
        overflow-y-auto
        z-20
      "
    >
      <nav className="space-y-6 ">
        <Section title="Texturas">
          {[
            { id: "lisa", label: "Clásico" },
            { id: "deportiva", label: "Velocidad" },
            { id: "mesh", label: "Transpirable" },
            { id: "microperforada", label: "AeroFlow" },
            { id: "carbono", label: "Carbono Tech" },
            { id: "lineas-pro", label: "Pulse Lines" },
            { id: "ondas", label: "Wave Motion" },
            { id: "grid-pro", label: "Wave Motion" },
            { id: "diamond-pro", label: "Diamond Pro" },
            { id: "wave-flow", label: "Wave Flow" },
            { id: "hex-pro", label: "Hex Pro" },
            { id: "carbon-pro", label: "Carbon Pro" },
            { id: "dot-matrix", label: "Dot Matrix" },
            { id: "speed-lines", label: "Speed Lines" },
            { id: "grid-elite", label: "Grid Elite" },
          ].map((t) => (
            <OptionButton
              key={t.id}
              text={t.label}
              selected={material === t.id}
              onClick={() => setMaterial(t.id)}
            />
          ))}
        </Section>

        <Section title="Diseños">
          <div className="col-span-2 space-y-4">
            <div className="flex items-center justify-between bg-gray-100 p-2 rounded-lg">
              <span className="text-sm font-medium">Activar Diseño</span>
              <button
                onClick={() => setTexture((t) => ({ ...t, active: !t.active }))}
                className={`w-12 h-6 rounded-full transition-colors duration-200 ${texture.active ? "bg-purple-600" : "bg-gray-300"}`}
              >
                <div
                  className={`w-4 h-4 bg-white rounded-full shadow transition-transform duration-200 transform ${texture.active ? "translate-x-7" : "translate-x-1"}`}
                />
              </button>
            </div>

            {texture.active && (
              <>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    // 🔹 Básico
                    { id: "none", label: "Ninguna" },

                    // 🟦 RAYAS (mismo comportamiento visual)
                    { id: "rayas-verticales", label: "Rayas Verticales" },
                    { id: "rayas-horizontales", label: "Rayas Horizontales" },
                    { id: "juventus", label: "Rayas Clásicas" },
                    { id: "psg", label: "Franja Central" },
                    { id: "ajax", label: "Franja Vertical" },
                    // { id: "rayas-medium", label: "Rayas Medias" },
                    {
                      id: "rayas-verticales-desplazadas",
                      label: "Rayas Desplazadas",
                    },

                    // 🌈 DEGRADADOS / TRANSICIONES
                    { id: "degradado", label: "Degradado" },
                    { id: "adidas-gradient", label: "Gradient Flow" },
                    { id: "geometric-fade-kit", label: "Fade Geométrico" },
                    { id: "gradient-striped-kit", label: "Rayas + Degradado" },

                    // 🔺 GEOMÉTRICOS
                    { id: "zigzag", label: "Zigzag" },
                    { id: "hexagonal", label: "Hexágonos" },
                    { id: "triangles", label: "Triángulos" },

                    // 🎯 DINÁMICOS / ENERGÍA (tipo Nike)
                    { id: "nike-diagonal", label: "Diagonal" },
                    { id: "nike-strike", label: "Strike Lines" },
                    { id: "adidas-training", label: "Training Lines" },

                    // 🟩 ORGÁNICOS

                    // 🧩 ESPECIALES
                    { id: "split", label: "Mitad y Mitad" },

                    { id: "pinstripe-double-fabric", label: "Rayas Doble Tela" },
                    { id: "energy-smoke-fade", label: "Humo Energético (Fade)" },
                    { id: "energy-flow-lines", label: "Humo Energético (Intenso)" },

                  ].map((t) => (
                    <button
                      key={t.id}
                      onClick={() =>
                        setTexture((prev) => ({ ...prev, type: t.id }))
                      }
                      className={`text-xs p-2 rounded border ${texture.type === t.id ? "bg-purple-100 border-purple-500" : "bg-white border-gray-200"}`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-semibold text-gray-700">
                    Color Primario
                  </label>
                  <ColorPalette
                    selected={texture.primaryColor}
                    onSelect={(c) =>
                      setTexture((prev) => ({ ...prev, primaryColor: c }))
                    }
                  />
                </div>



                <div className="space-y-2">
                  <label className="text-xs font-semibold text-gray-700">
                    Color Secundario
                  </label>
                  <ColorPalette
                    selected={texture.secondaryColor}
                    onSelect={(c) =>
                      setTexture((prev) => ({ ...prev, secondaryColor: c }))
                    }
                  />
                </div>

                <div className="col-span-2 space-y-2 py-2 border-y border-gray-100">
                  <label className="text-xs font-bold text-gray-700 uppercase">
                    Zonas de Aplicación del Diseño
                  </label>
                  <div className="grid grid-cols-2 gap-1.5">
                    {[
                      { id: "frente", label: "Frente" },
                      { id: "espalda", label: "Espalda" },
                      { id: "cuello", label: "Cuello" },
                      { id: "manga_izquierda", label: "Manga Izq." },
                      { id: "manga_derecha", label: "Manga Der." },
                    ].map((z) => (
                      <div
                        key={z.id}
                        className="flex items-center justify-between bg-white p-1.5 rounded-md border border-gray-200 shadow-sm"
                      >
                        <span className="text-[10px] font-bold text-gray-600 uppercase">
                          {z.label}
                        </span>
                        <button
                          onClick={() =>
                            setTextureZones((prev) => ({
                              ...prev,
                              [z.id]: !prev[z.id],
                            }))
                          }
                          className={`w-8 h-4 rounded-full transition-colors duration-200 ${textureZones[z.id] ? "bg-purple-600" : "bg-gray-300"}`}
                        >
                          <div
                            className={`w-2.5 h-2.5 bg-white rounded-full shadow transition-transform duration-200 transform ${textureZones[z.id] ? "translate-x-4.5" : "translate-x-1"}`}
                          />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>
        </Section>

        <Section title="Frente">
          <ColorPalette
            selected={colors.torso}
            onSelect={(c) => setColors((p) => ({ ...p, torso: c }))}
          />
        </Section>

        <Section title="Espalda">
          <ColorPalette
            selected={colors.back}
            onSelect={(c) => setColors((p) => ({ ...p, back: c }))}
          />
        </Section>

        <Section title="Manga Izquierda">
          <ColorPalette
            selected={colors.manga_izquierda}
            onSelect={(c) => setColors((p) => ({ ...p, manga_izquierda: c }))}
          />
        </Section>

        <Section title="Manga Derecha">
          <ColorPalette
            selected={colors.manga_derecha}
            onSelect={(c) => setColors((p) => ({ ...p, manga_derecha: c }))}
          />
        </Section>

        <Section title="Cuello">
          <ColorPalette
            selected={colors.collar}
            onSelect={(c) => setColors((p) => ({ ...p, collar: c }))}
          />
        </Section>

        <Section title="Logo">
          <LogoUploadLink onLogoSelect={setLogoUrl} />
        </Section>

        <Section title="Texto">
          <TextColor3DNameAndNumber
            nameColor={nameColor}
            setNameColor={setNameColor}
            nameFont={nameFont}
            setNameFont={setNameFont}
            numberColor={numberColor}
            setNumberColor={setNumberColor}
            numberFont={numberFont}
            setNumberFont={setNumberFont}
          />
        </Section>

        <Section title="Agregar Jugadores">
          <PlayersSection
            players={players}
            setPlayers={setPlayers}
            visiblePlayerId={visiblePlayerId}
            setVisiblePlayerId={setVisiblePlayerId}
            setVisiblePlayer={setVisiblePlayer}
          />
        </Section>

        {/* GUARDAR */}
        <button
          onClick={handleSave}
          style={{ fontFamily: "Montserrat1" }}
          className="w-full bg-personalizado py-3 rounded-lg text-lg shadow-sm hover:scale-110 transition-transform duration-200 cursor-pointer hover:shadow-md hover:bg-personalizado-click-hover"
        >
          Guardar Uniforme
        </button>
      </nav>
    </aside>
  );
}

// Titulos

function Section({ title, icon: Icon, children }) {
  const [open, setOpen] = useState(true);
  const id = title.replace(/\s+/g, "-").toLowerCase();

  return (
    <section>
      <header>
        <button
          type="button"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          aria-controls={id}
          style={{ fontFamily: "Arboria" }}
          className="
            w-full
            flex
            justify-between
            items-center
            text-left
            transition
            bg-personalizado
            px-3 py-2
            rounded-lg
            cursor-pointer
          "
        >
          <span className="flex items-center gap-2">
            {Icon && <Icon className="w-5 h-5 text-purple-700 " />}
            {title}
          </span>

          <ChevronDownIcon
            className={`
              w-5 h-5 transition-transform duration-200 
              ${open ? "rotate-180" : ""}
            `}
          />
        </button>
      </header>

      {open && children && (
        <div id={id} className="mt-3 grid grid-cols-2 gap-2">
          {children}
        </div>
      )}
    </section>
  );
}

// TIPOS DE TELA

function OptionButton({ text, selected, onClick }) {
  const baseClasses = `cursor-pointer rounded-lg py-1.5 text-sm font-medium transition transition-transform duration-300 hover:scale-105`;
  const colorClasses = selected
    ? "bg-personalizado-click-hover"
    : "bg-personalizado-click hover:bg-personalizado-click-hover";

  return (
    <button
      style={{ fontFamily: "Montserrat1" }}
      type="button"
      className={`${baseClasses} ${colorClasses}`}
      onClick={onClick}
    >
      {text}
    </button>
  );
}

// Color PALETA DAME PALETA

function ColorPalette({ selected, onSelect }) {
  const colors = [
    // Fila 1 - Grises y neutrales
    "rgb(255, 255, 255)",
    "rgb(200, 200, 200)",
    "rgb(150, 150, 150)",
    "rgb(120, 120, 120)",
    "rgb(80, 80, 80)",
    "rgb(40, 40, 40)",
    // Fila 2 - Rojos y vinos
    "rgb(220, 220, 220)",
    "rgb(139, 69, 69)",
    "rgb(178, 34, 34)",
    "rgb(220, 20, 60)",
    "rgb(250, 128, 114)",
    "rgb(255, 140, 105)",
    // Fila 3 - Naranjas y amarillos
    "rgb(200, 100, 50)",
    "rgb(255, 127, 80)",
    "rgb(255, 165, 0)",
    "rgb(255, 200, 0)",
    "rgb(240, 230, 150)",
    "rgb(255, 255, 0)",
    // Fila 4 - Verdes lima y verdes
    "rgb(200, 255, 50)",
    "rgb(173, 255, 47)",
    "rgb(152, 251, 152)",
    "rgb(34, 139, 34)",
    "rgb(0, 128, 128)",
    "rgb(72, 209, 204)",
    // Fila 5 - Azules y teals
    "rgb(30, 144, 255)",
    "rgb(135, 206, 235)",
    "rgb(25, 25, 112)",
    "rgb(0, 51, 102)",
    "rgb(25, 25, 112)",
    "rgb(70, 130, 180)",
    // Fila 6 - Púrpuras y pinks
    "rgb(75, 0, 130)",
    "rgb(138, 43, 226)",
    "rgb(186, 85, 211)",
    "rgb(216, 191, 216)",
    "rgb(255, 192, 203)",
    "rgb(219, 39, 119)",
  ];

  return (
    <div className="col-span-2 grid grid-cols-7 gap-2 w-fit mx-auto">
      {colors.map((color, index) => (
        <button
          key={index}
          title={color}
          style={{ backgroundColor: color }}
          onClick={() => onSelect && onSelect(color)}
          className={`
            w-8 h-8
            rounded
            border
            border-gray-300 
            hover:scale-140
            transition-transform
            duration-200
            cursor-pointer
            shadow-sm
            hover:shadow-md
            ${selected === color ? "ring-2 ring-purple-500" : ""}
          `}
        />
      ))}
    </div>
  );
}

// Text NOMBRE DE ...

function TextSection({
  value,
  onChange,
  placeholder = "Escribe aquí...",
  selected,
  onFocus,
  selectedFont,
  onFontSelect,
}) {
  const fonts = ["INTER", "ACTOR", "MONTSSERRAT", "JOMHURIA"];

  return (
    <div className="col-span-2 space-y-4 ">
      {/* Input de texto */}
      <div style={{ fontFamily: "Montserrat1" }}>
        <label className="block text-xs font-semibold text-gray-700 mb-2">
          Texto
        </label>
        <input
          type="text"
          value={value}
          onChange={(e) => onChange && onChange(e.target.value)}
          onFocus={onFocus}
          placeholder={placeholder}
          className={`
            w-full
            border-b-2
            border-gray-300
            bg-transparent
            px-2
            py-1
            text-sm
            focus:outline-none
            focus:border-purple-500
            placeholder-gray-400
            ${selected ? "ring-2 ring-purple-500" : ""}
          `}
        />
      </div>

      {/* Fuentes */}
      <div>
        <label className="block text-xs font-semibold text-gray-700 mb-2">
          Fuente
        </label>
        <div className="grid grid-cols-2 gap-2">
          {fonts.map((font) => {
            const isSel = selectedFont === font;
            const baseClasses = `rounded-lg py-2 px-3 text-xs font-medium transition text-gray-600 cursor-pointer`;
            const colorClasses = isSel
              ? "bg-personalizado-click-hover"
              : "bg-personalizado-click hover:bg-personalizado-click-hover";
            return (
              <button
                key={font}
                className={`${baseClasses} ${colorClasses}`}
                style={{ fontFamily: font.toLowerCase() }}
                onClick={() => onFontSelect && onFontSelect(font)}
              >
                {font}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// Logoo

function LogoUploadLink({ onLogoSelect }) {
  // const navigate = useNavigate();

  const handleOpenLogoWindow = () => {
    // Navega a la página de agregar logo en la misma ventana
    // navigate("/agregar-logo");

    window.open("https://customer-order-screen.onrender.com/personalizador");
  };

  return (
    <div className="col-span-2 flex flex-col items-center gap-3">
      <button
        onClick={handleOpenLogoWindow}
        className="
          w-full
          flex
          items-center
          justify-center
        bg-personalizado-click
        hover:bg-personalizado-click-hover
          rounded-lg
          py-10
          text-sm
          font-medium
          cursor-pointer
          transition
        "
      >
        <ArrowUpTrayIcon className="w-4 h-4 " />
        <p className="ml-2">UPLOAD</p>
      </button>
    </div>
  );
}

// Componente para Texto en 3D - Color y Fuente SEPARADOS para Nombre y Número

function TextColor3DNameAndNumber({
  nameColor,
  setNameColor,
  nameFont,
  setNameFont,
  numberColor,
  setNumberColor,
  numberFont,
  setNumberFont,
}) {
  const fontOptions = ["ARBORIA", "CHAKRA", "MONTSERRAT"];

  // Paleta de colores para el texto 3D
  const textColors = [
    // Fila 1 - Blancos y grises
    "rgb(255, 255, 255)",
    "rgb(200, 200, 200)",
    "rgb(150, 150, 150)",
    "rgb(120, 120, 120)",
    "rgb(80, 80, 80)",
    "rgb(40, 40, 40)",
    // Fila 2 - Rojos
    "rgb(220, 220, 220)",
    "rgb(139, 69, 69)",
    "rgb(178, 34, 34)",
    "rgb(220, 20, 60)",
    "rgb(250, 128, 114)",
    "rgb(255, 140, 105)",
    // Fila 3 - Amarillos y naranjas
    "rgb(200, 100, 50)",
    "rgb(255, 127, 80)",
    "rgb(255, 165, 0)",
    "rgb(255, 200, 0)",
    "rgb(240, 230, 150)",
    "rgb(255, 255, 0)",
    // Fila 4 - Verdes
    "rgb(200, 255, 50)",
    "rgb(173, 255, 47)",
    "rgb(152, 251, 152)",
    "rgb(34, 139, 34)",
    "rgb(0, 128, 128)",
    "rgb(72, 209, 204)",
    // Fila 5 - Azules
    "rgb(30, 144, 255)",
    "rgb(135, 206, 235)",
    "rgb(25, 25, 112)",
    "rgb(0, 51, 102)",
    "rgb(25, 25, 112)",
    "rgb(70, 130, 180)",
    // Fila 6 - Púrpuras
    "rgb(75, 0, 130)",
    "rgb(138, 43, 226)",
    "rgb(186, 85, 211)",
    "rgb(216, 191, 216)",
    "rgb(255, 192, 203)",
    "rgb(219, 39, 119)",
  ];

  return (
    <div className="col-span-2 space-y-6">
      {/* SECCIÓN NOMBRE */}
      <div className="space-y-3 border-b pb-4">
        <label className="block text-xs font-semibold text-gray-700">
          Color del Nombre
        </label>

        {/* Grid de colores para nombre */}
        <div className="grid grid-cols-7 gap-2 w-fit mx-auto">
          {textColors.map((color, index) => (
            <button
              key={`name-${index}`}
              title={color}
              style={{ backgroundColor: color }}
              onClick={() => setNameColor(color)}
              className={`
                w-8 h-8
                rounded
                border
                border-gray-300 
                hover:scale-140
                transition-transform
                duration-200
                cursor-pointer
                shadow-sm
                hover:shadow-md
                ${nameColor === color ? "ring-2 ring-purple-500" : ""}
              `}
            />
          ))}
        </div>

        {/* Fuente del nombre */}
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-2">
            Fuente del Nombre
          </label>
          <div className="grid grid-cols-3 gap-2">
            {fontOptions.map((font) => {
              const isSel = nameFont === font;
              const baseClasses = `rounded-lg py-2 px-2 text-xs font-medium transition text-gray-600 cursor-pointer text-center`;
              const colorClasses = isSel
                ? "bg-personalizado-click-hover"
                : "bg-personalizado-click hover:bg-personalizado-click-hover";
              return (
                <button
                  key={`name-font-${font}`}
                  className={`${baseClasses} ${colorClasses}`}
                  style={{ fontFamily: font.toLowerCase() }}
                  onClick={() => setNameFont(font)}
                >
                  {font}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* SECCIÓN NÚMERO */}
      <div className="space-y-3">
        <label className="block text-xs font-semibold text-gray-700">
          Color del Número
        </label>

        {/* Grid de colores para número */}
        <div className="grid grid-cols-7 gap-2 w-fit mx-auto">
          {textColors.map((color, index) => (
            <button
              key={`number-${index}`}
              title={color}
              style={{ backgroundColor: color }}
              onClick={() => setNumberColor(color)}
              className={`
                w-8 h-8
                rounded
                border
                border-gray-300 
                hover:scale-140
                transition-transform
                duration-200
                cursor-pointer
                shadow-sm
                hover:shadow-md
                ${numberColor === color ? "ring-2 ring-purple-500" : ""}
              `}
            />
          ))}
        </div>

        {/* Fuente del número */}
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-2">
            Fuente del Número
          </label>
          <div className="grid grid-cols-3 gap-2">
            {fontOptions.map((font) => {
              const isSel = numberFont === font;
              const baseClasses = `rounded-lg py-2 px-2 text-xs font-medium transition text-gray-600 cursor-pointer text-center`;
              const colorClasses = isSel
                ? "bg-personalizado-click-hover"
                : "bg-personalizado-click hover:bg-personalizado-click-hover";
              return (
                <button
                  key={`number-font-${font}`}
                  className={`${baseClasses} ${colorClasses}`}
                  style={{ fontFamily: font.toLowerCase() }}
                  onClick={() => setNumberFont(font)}
                >
                  {font}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

// Componente para Texto en 3D - Color y Fuente

function TextColor3D({ textColor, setTextColor, fontType, setFontType }) {
  const fontOptions = ["ARBORIA", "CHAKRA", "MONTSERRAT"];

  // Paleta de colores para el texto 3D
  const textColors = [
    // Fila 1 - Blancos y grises
    "rgb(255, 255, 255)",
    "rgb(200, 200, 200)",
    "rgb(150, 150, 150)",
    "rgb(120, 120, 120)",
    "rgb(80, 80, 80)",
    "rgb(40, 40, 40)",
    // Fila 2 - Rojos
    "rgb(220, 220, 220)",
    "rgb(139, 69, 69)",
    "rgb(178, 34, 34)",
    "rgb(220, 20, 60)",
    "rgb(250, 128, 114)",
    "rgb(255, 140, 105)",
    // Fila 3 - Amarillos y naranjas
    "rgb(200, 100, 50)",
    "rgb(255, 127, 80)",
    "rgb(255, 165, 0)",
    "rgb(255, 200, 0)",
    "rgb(240, 230, 150)",
    "rgb(255, 255, 0)",
    // Fila 4 - Verdes
    "rgb(200, 255, 50)",
    "rgb(173, 255, 47)",
    "rgb(152, 251, 152)",
    "rgb(34, 139, 34)",
    "rgb(0, 128, 128)",
    "rgb(72, 209, 204)",
    // Fila 5 - Azules
    "rgb(30, 144, 255)",
    "rgb(135, 206, 235)",
    "rgb(25, 25, 112)",
    "rgb(0, 51, 102)",
    "rgb(25, 25, 112)",
    "rgb(70, 130, 180)",
    // Fila 6 - Púrpuras
    "rgb(75, 0, 130)",
    "rgb(138, 43, 226)",
    "rgb(186, 85, 211)",
    "rgb(216, 191, 216)",
    "rgb(255, 192, 203)",
    "rgb(219, 39, 119)",
  ];

  return (
    <div className="col-span-2 space-y-4">
      {/* Paleta de colores */}
      <div className="space-y-3">
        <label className="block text-xs font-semibold text-gray-700">
          Color del Texto
        </label>

        {/* Grid de colores */}
        <div className="grid grid-cols-7 gap-2 w-fit mx-auto">
          {textColors.map((color, index) => (
            <button
              key={index}
              title={color}
              style={{ backgroundColor: color }}
              onClick={() => setTextColor(color)}
              className={`
                w-8 h-8
                rounded
                border
                border-gray-300 
                hover:scale-140
                transition-transform
                duration-200
                cursor-pointer
                shadow-sm
                hover:shadow-md
                ${textColor === color ? "ring-2 ring-purple-500" : ""}
              `}
            />
          ))}
        </div>
      </div>

      {/* Fuente */}
      <div>
        <label className="block text-xs font-semibold text-gray-700 mb-2">
          Fuente
        </label>
        <div className="grid grid-cols-3 gap-2">
          {fontOptions.map((font) => {
            const isSel = fontType === font;
            const baseClasses = `rounded-lg py-2 px-2 text-xs font-medium transition text-gray-600 cursor-pointer text-center`;
            const colorClasses = isSel
              ? "bg-personalizado-click-hover"
              : "bg-personalizado-click hover:bg-personalizado-click-hover";
            return (
              <button
                key={font}
                className={`${baseClasses} ${colorClasses}`}
                style={{ fontFamily: font.toLowerCase() }}
                onClick={() => setFontType(font)}
              >
                {font}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// Players Section

function PlayersSection({
  players,
  setPlayers,
  visiblePlayerId,
  setVisiblePlayerId,
  setVisiblePlayer,
}) {
  // handlers are now passed from parent
  const [selectedId, setSelectedId] = useState(null);

  const handleAdd = () => {
    const newPlayer = {
      id: Date.now(),
      name: "",
      gender: "I",
      jersey: "2",
      number: 0,
      quantity: 1,
    };
    setPlayers([...players, newPlayer]);
  };

  const handleRemove = (id) => {
    setPlayers(players.filter((p) => p.id !== id));
    if (visiblePlayerId === id) {
      setVisiblePlayerId(null);
      setVisiblePlayer(null);
    }
  };

  const handleChange = (id, field, value) => {
    // Validar campos requeridos
    if ((field === "gender" || field === "jersey") && value === "") {
      return; // No permitir valores vacíos
    }

    // Validación del nombre - máximo 8 caracteres, sin números
    if (field === "name") {
      // Remover solo números, permitir letras y caracteres especiales
      const noNumbers = value.replace(/\d/g, "");
      // Limitar a 8 caracteres
      if (noNumbers.length > 9) {
        return; // No permitir más de 8 caracteres
      }
      value = noNumbers;
    }

    // Validación del número - máximo 4 dígitos, solo números
    if (field === "number") {
      // Remover caracteres no numéricos
      const digitsOnly = value.replace(/\D/g, "");
      // Limitar a 4 dígitos
      if (digitsOnly.length > 4) {
        return; // No permitir más de 4 dígitos
      }
      value = digitsOnly ? parseInt(digitsOnly) : 0;
    }

    if (field === "quantity") {
      const quantityValue = parseInt(value) || 0;
      if (quantityValue < 1) {
        return; // No permitir cantidad menor a 1
      }
    }

    setPlayers(
      players.map((p) => {
        if (p.id === id) {
          const updated = { ...p, [field]: value };
          // Si se cambia el género, asignar automáticamente el primer jersey disponible
          if (field === "gender") {
            updated.jersey = value === "I" ? "2" : "XCH"; // Primer tamaño para cada género
          }
          // Actualizar visiblePlayer en tiempo real si es el jugador activo
          if (visiblePlayerId === id) {
            setVisiblePlayer(updated);
          }
          return updated;
        }
        return p;
      }),
    );
  };

  const handleToggleEye = (player) => {
    if (visiblePlayerId === player.id) {
      // Si está activado, desactivar
      setVisiblePlayerId(null);
      setVisiblePlayer(null);
    } else {
      // Si no está activado, activar este y desactivar los demás
      setVisiblePlayerId(player.id);
      setVisiblePlayer(player);
    }
  };

  return (
    <div className="col-span-2 space-y-6 relative">
      {players.map((player) => (
        <div
          key={player.id}
          className={`space-y-2 cursor-pointer ${selectedId === player.id ? "ring-2 ring-purple-500" : ""}`}
          onClick={() => setSelectedId(player.id)}
        >
          {/* FILA SUPERIOR */}
          <div className="flex items-end gap-2">
            {/* OJO */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleToggleEye(player);
              }}
              className={`p-2 rounded-lg shadow cursor-pointer transition-colors ${visiblePlayerId === player.id
                  ? "bg-blue-500 text-white"
                  : "bg-personalizado-click"
                }`}
            >
              <EyeIcon className="w-5 h-5" />
            </button>

            {/* GEN */}
            <div title="Genero" className="flex flex-col text-xs">
              <span>Gen</span>
              <select
                value={player.gender}
                onChange={(e) =>
                  handleChange(player.id, "gender", e.target.value)
                }
                className="bg-purple-200 rounded-lg px-2 py-1 font-semibold"
                onClick={(e) => e.stopPropagation()}
                required
              >
                <option title="Infantil" value="I">
                  I
                </option>
                <option title="Hombre" value="H">
                  H
                </option>
                <option title="Mujer" value="M">
                  M
                </option>
              </select>
            </div>

            {/* JERSEY */}
            <div className="flex flex-col text-xs">
              <span>Jersey</span>
              <select
                value={player.jersey}
                onChange={(e) =>
                  handleChange(player.id, "jersey", e.target.value)
                }
                className="bg-purple-200 rounded-lg px-2 py-1 font-semibold"
                onClick={(e) => e.stopPropagation()}
                required
              >
                {player.gender === "I" ? (
                  <>
                    <option value="XCH">2</option>
                    <option value="CH">4</option>
                    <option value="MD">6</option>
                    <option value="GD">8</option>
                    <option value="XL">10</option>
                    <option value="XXL">12</option>
                    <option value="XXXL">14</option>
                  </>
                ) : (
                  <>
                    <option value="XCH">XCH</option>
                    <option value="CH">CH</option>
                    <option value="MD">MD</option>
                    <option value="GD">GD</option>
                    <option value="XL">XL</option>
                    <option value="XXL">XXL</option>
                    <option value="XXXL">XXXL</option>
                  </>
                )}
              </select>
            </div>

            {/* NUM */}
            <div title="Número del jugador" className="flex flex-col text-xs">
              <span>Num</span>
              <input
                type="text"
                inputMode="numeric"
                value={player.number}
                onChange={(e) =>
                  handleChange(player.id, "number", e.target.value)
                }
                maxLength="4"
                placeholder="0-9999"
                className="bg-purple-200 rounded-lg px-2 py-1 w-14 text-black font-semibold"
                style={{ fontFamily: "Courier New, monospace" }}
                onClick={(e) => e.stopPropagation()}
              />
            </div>

            {/* CANTI */}
            <div
              title="Cantidad de camisetas"
              className="flex flex-col text-xs"
            >
              <span>Canti</span>
              <input
                type="number"
                value={player.quantity}
                onChange={(e) =>
                  handleChange(player.id, "quantity", e.target.value)
                }
                className="bg-purple-200 rounded-lg px-2 py-1 w-14 font-semibold"
                onClick={(e) => e.stopPropagation()}
                min="1"
                required
              />
            </div>

            {/* DELETE */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleRemove(player.id);
              }}
              className="bg-red-500 text-white px-3 py-2 rounded-lg shadow cursor-pointer"
            >
              ✕
            </button>
          </div>

          {/* NOMBRE */}
          <input
            type="text"
            placeholder="Nombre del jugador"
            value={player.name}
            onChange={(e) => handleChange(player.id, "name", e.target.value)}
            maxLength="8"
            className="w-full bg-purple-200 rounded-lg px-3 py-2 shadow font-semibold text-black"
            style={{ fontFamily: "Georgia, serif" }}
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      ))}

      {/* BOTÓN + */}
      <div className="flex justify-end">
        <button
          onClick={handleAdd}
          className="bg-green-600 text-white text-xl w-10 h-10 rounded-lg shadow-lg cursor-pointer"
        >
          +
        </button>
      </div>
    </div>
  );
}
