'use client';
// ============================================================
//  UsuarioProvider  -  Comparte los datos del usuario con todas las pantallas
//
//  En cualquier pantalla se puede escribir:
//      const usuario = useUsuario();
//      if (usuario.rol === 'admin') { ... }
// ============================================================
import { createContext, useContext } from 'react';

const UsuarioContext = createContext(null);

export function UsuarioProvider({ usuario, children }) {
  return <UsuarioContext.Provider value={usuario}>{children}</UsuarioContext.Provider>;
}

export function useUsuario() {
  return useContext(UsuarioContext);
}
