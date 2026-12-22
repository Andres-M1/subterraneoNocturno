"use client";

import { useEffect, useRef, useState, type RefObject } from "react";

// "nativo": Fullscreen API del navegador.
// "ventana": respaldo cuando el navegador no la permite (por ejemplo, iPhone):
// el lector ocupa toda la ventana.
export type ModoPantallaCompleta = "nativo" | "ventana" | null;

const SELECTOR_ENFOCABLES =
  'button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])';

function enfocablesDe(contenedor: HTMLElement) {
  return [...contenedor.querySelectorAll<HTMLElement>(SELECTOR_ENFOCABLES)];
}

export function usarPantallaCompleta(
  contenedor: RefObject<HTMLElement | null>,
  alSalir: () => void,
) {
  const [modo, setModo] = useState<ModoPantallaCompleta>(null);
  const alSalirActual = useRef(alSalir);
  useEffect(() => {
    alSalirActual.current = alSalir;
  });

  async function abrir() {
    const elemento = contenedor.current;
    if (!elemento || modo) return;
    if (document.fullscreenEnabled && elemento.requestFullscreen) {
      try {
        await elemento.requestFullscreen({ navigationUI: "hide" });
        setModo("nativo");
        return;
      } catch {
        // El navegador lo rechazó: se usa la ventana completa.
      }
    }
    setModo("ventana");
  }

  function cerrar() {
    if (document.fullscreenElement) {
      // Al salir, el evento fullscreenchange actualiza el modo.
      document.exitFullscreen().catch(() => setModo(null));
    } else {
      setModo(null);
    }
  }

  // Si se sale del modo nativo con Escape o con el gesto del sistema.
  useEffect(() => {
    const alCambiar = () => {
      if (!document.fullscreenElement) {
        setModo((anterior) => (anterior === "nativo" ? null : anterior));
      }
    };
    document.addEventListener("fullscreenchange", alCambiar);
    return () => document.removeEventListener("fullscreenchange", alCambiar);
  }, []);

  // Mientras está abierto: sin scroll de fondo (modo ventana), foco atrapado
  // dentro del lector y Escape para salir (en el modo nativo lo maneja el navegador).
  useEffect(() => {
    const elemento = contenedor.current;
    if (!modo || !elemento) return;

    const overflowAnterior = document.documentElement.style.overflow;
    if (modo === "ventana") document.documentElement.style.overflow = "hidden";

    elemento.querySelector<HTMLElement>("[data-enfoque-inicial]")?.focus();

    const alEnfocar = (evento: FocusEvent) => {
      if (!elemento.contains(evento.target as Node)) {
        elemento.querySelector<HTMLElement>("[data-enfoque-inicial]")?.focus();
      }
    };
    const alPresionar = (evento: KeyboardEvent) => {
      if (evento.key === "Escape" && modo === "ventana") {
        evento.preventDefault();
        setModo(null);
        return;
      }
      if (evento.key !== "Tab") return;
      const enfocables = enfocablesDe(elemento);
      if (enfocables.length === 0) return;
      const primero = enfocables[0];
      const ultimo = enfocables[enfocables.length - 1];
      const activo = document.activeElement;
      if (evento.shiftKey && (activo === primero || !elemento.contains(activo))) {
        evento.preventDefault();
        ultimo.focus();
      } else if (!evento.shiftKey && (activo === ultimo || !elemento.contains(activo))) {
        evento.preventDefault();
        primero.focus();
      }
    };
    document.addEventListener("focusin", alEnfocar);
    document.addEventListener("keydown", alPresionar);

    return () => {
      document.documentElement.style.overflow = overflowAnterior;
      document.removeEventListener("focusin", alEnfocar);
      document.removeEventListener("keydown", alPresionar);
      alSalirActual.current();
    };
  }, [modo, contenedor]);

  return { modo, abrir, cerrar };
}
