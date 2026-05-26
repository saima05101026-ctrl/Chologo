"use client"

import { useState, ReactNode } from "react"
import { LoadingAnimation } from "./loading-animation"

interface LoadingWrapperProps {
  children: ReactNode
}

export function LoadingWrapper({ children }: LoadingWrapperProps) {
  const [showLoading, setShowLoading] = useState(true)

  const handleLoadingComplete = () => {
    setShowLoading(false)
  }

  return (
    <>
      {showLoading && (
        <LoadingAnimation onComplete={handleLoadingComplete} duration={6000} />
      )}
      <div className={showLoading ? "opacity-0" : "opacity-100 transition-opacity duration-300"}>
        {children}
      </div>
    </>
  )
}
