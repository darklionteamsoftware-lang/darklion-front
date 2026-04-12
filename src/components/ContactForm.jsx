import React from "react";
import PropTypes from "prop-types";

export default function ContactForm({
  data,
  onChange,
  onCancel,
  onSubmit,
  sending,
  fieldErrors,
}) {
  const handleChange = (field) => (e) => {
    onChange(field, e.target.value);
  };

  return (
    <aside
      aria-label="Formulario de datos de contacto"
      className="w-full md:sticky md:top-24 md:left-0 md:w-90 max-h-none md:max-h-[calc(150vh-200px)] backdrop-blur rounded-2xl shadow-xl p-2 md:p-5 overflow-y-auto z-20 m-2 md:m-5"
    >
      <h2 className="text-2xl font-bold text-center py-8 rounded-t-2xl bg-personalizado to-purple-40 -mx-5 mb-8 ">
        DATOS DE CONTACTO
      </h2>
      <div className="space-y-6">
        <div>
          <label className="block text-xs md:text-sm font-medium text-gray-700 mb-2 md:mb-3">
            Nombre
          </label>
          <input
            type="text"
            value={data.nombre}
            onChange={handleChange("nombre")}
            placeholder="Tu nombre"
            className={`w-full px-2 md:px-3 py-2 border-b-2 transition text-xs md:text-sm focus:outline-none ${
              fieldErrors?.nombre
                ? "border-red-500 focus:border-red-600"
                : "border-gray-300 focus:border-purple-600"
            }`}
          />
          {fieldErrors?.nombre && (
            <p className="text-xs md:text-sm text-red-600 mt-2">{fieldErrors.nombre}</p>
          )}
        </div>

        <div>
          <label className="block text-xs md:text-sm font-medium text-gray-700 mb-2 md:mb-3">
            Teléfono
          </label>
          <input
            type="tel"
            value={data.telefono}
            onChange={handleChange("telefono")}
            placeholder="Tu teléfono"
            className={`w-full px-2 md:px-3 py-2 border-b-2 transition text-xs md:text-sm focus:outline-none ${
              fieldErrors?.telefono
                ? "border-red-500 focus:border-red-600"
                : "border-gray-300 focus:border-purple-600"
            }`}
          />
          {fieldErrors?.telefono && (
            <p className="text-xs md:text-sm text-red-600 mt-2">{fieldErrors.telefono}</p>
          )}
        </div>

        <div>
          <label className="block text-xs md:text-sm font-medium text-gray-700 mb-2 md:mb-3">
            Correo Electrónico
          </label>
          <input
            type="email"
            value={data.correo}
            onChange={handleChange("correo")}
            placeholder="tu@email.com"
            className={`w-full px-2 md:px-3 py-2 border-b-2 transition text-xs md:text-sm focus:outline-none ${
              fieldErrors?.correo
                ? "border-red-500 focus:border-red-600"
                : "border-gray-300 focus:border-purple-600"
            }`}
          />
          {fieldErrors?.correo && (
            <p className="text-xs md:text-sm text-red-600 mt-2">{fieldErrors.correo}</p>
          )}
        </div>

        <div className="flex flex-col gap-2 md:gap-3 mt-6 md:mt-8">
          <button
            onClick={onCancel}
            disabled={sending}
            className="w-full px-3 md:px-4 py-2 bg-gray-300 hover:bg-gray-400 text-gray-800 font-semibold text-sm md:text-base rounded-lg transition disabled:opacity-50"
          >
            Cancelar
          </button>
          <button
            onClick={onSubmit}
            disabled={sending}
            className="w-full px-3 md:px-4 py-2 bg-personalizado hover:bg-personalizado-click-hover font-semibold text-sm md:text-base rounded-lg transition disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {sending ? (
              <>
                <svg
                  className="animate-spin h-5 w-5 text-purple-700"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  ></circle>
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  ></path>
                </svg>
                <span>Enviando...</span>
              </>
            ) : (
              "Contactame"
            )}
          </button>
        </div>
      </div>
    </aside>
  );
}

ContactForm.propTypes = {
  data: PropTypes.shape({
    nombre: PropTypes.string,
    telefono: PropTypes.string,
    correo: PropTypes.string,
  }).isRequired,
  onChange: PropTypes.func.isRequired,
  onCancel: PropTypes.func.isRequired,
  onSubmit: PropTypes.func.isRequired,
  sending: PropTypes.bool,
  fieldErrors: PropTypes.shape({
    nombre: PropTypes.string,
    telefono: PropTypes.string,
    correo: PropTypes.string,
  }),
};
