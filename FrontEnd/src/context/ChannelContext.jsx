import React, { createContext } from 'react'
import { Outlet } from 'react-router'


/// Estado de canales, cargando canales, error de canales
export const ChannelContext = createContext()

export function ChannelContextProvider() {
    return (
        <ChannelContext.Provider>
            <Outlet />
        </ChannelContext.Provider>
    )
}