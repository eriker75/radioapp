"use client"
import { useState } from "react"
import type React from "react"

import { Eye, EyeOff, Shield, Radio } from "lucide-react"
import Link from "next/link"

export default function AdminLoginPage() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    // Simulate admin login process
    setTimeout(() => {
      setIsLoading(false)
      // Redirect to admin dashboard
      window.location.href = "/dashboard"
    }, 1500)
  }

  return (
    <div className="min-h-screen bg-zinc-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="bg-zinc-800 rounded-lg shadow-xl p-8 border border-zinc-700">
          {/* Logo and Title */}
          <div className="text-center mb-8">
            <div className="flex items-center justify-center mb-4">
              <div className="w-12 h-12 bg-orange-500 rounded-full flex items-center justify-center">
                <Shield className="w-6 h-6 text-black" />
              </div>
            </div>
            <h1 className="text-2xl font-bold text-white mb-2">Panel Administrativo</h1>
            <p className="text-zinc-400">Acceso exclusivo para administradores</p>
          </div>

          {/* Admin Notice */}
          <div className="bg-orange-500/10 border border-orange-500/20 rounded-lg p-3 mb-6">
            <div className="flex items-center gap-2">
              <Shield size={16} className="text-orange-400" />
              <span className="text-orange-400 text-sm font-medium">Área Restringida</span>
            </div>
            <p className="text-zinc-300 text-xs mt-1">Solo personal autorizado puede acceder a esta sección</p>
          </div>

          {/* Login Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="admin-email" className="block text-sm font-medium text-zinc-300 mb-2">
                Email Administrativo
              </label>
              <input
                id="admin-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full px-3 py-2 bg-zinc-700 border border-zinc-600 rounded-lg text-white placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                placeholder="admin@radiostream.com"
              />
            </div>

            <div>
              <label htmlFor="admin-password" className="block text-sm font-medium text-zinc-300 mb-2">
                Contraseña Administrativa
              </label>
              <div className="relative">
                <input
                  id="admin-password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="w-full px-3 py-2 bg-zinc-700 border border-zinc-600 rounded-lg text-white placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent pr-10"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-zinc-400 hover:text-zinc-300"
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-orange-500 hover:bg-orange-600 disabled:bg-orange-700 text-black font-medium py-2 px-4 rounded-lg transition-colors duration-200 disabled:cursor-not-allowed"
            >
              {isLoading ? "Verificando acceso..." : "Acceder al Panel"}
            </button>
          </form>

          {/* Footer Links */}
          <div className="mt-6 text-center space-y-2">
            <Link
              href="/"
              className="text-green-400 hover:text-green-300 text-sm flex items-center justify-center gap-1"
            >
              <Radio size={14} />
              Volver a RadioStream
            </Link>
            <div className="text-zinc-500 text-xs">
              <span>¿Problemas de acceso? Contacta al administrador del sistema</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
