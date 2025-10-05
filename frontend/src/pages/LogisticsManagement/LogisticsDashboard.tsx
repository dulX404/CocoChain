import React from 'react'
import OperationsManagerLayout from '../../components/OperationsManagerLayout'

const LogisticsDashboard = () => {
  return (

    <OperationsManagerLayout>

    <div className="min-h-screen flex items-center justify-center bg-gradient-to-r from-green-400 to-green-600">
      <div className="text-center p-8 bg-white/20 backdrop-blur-md rounded-3xl shadow-lg animate-fade-in">
        <h1 className="text-4xl md:text-5xl font-extrabold text-blue-950 animate-bounce">
          Logistics Manager Dashboard ---Testing Page---
        </h1>
        <p className="mt-4 text-xl text-green-800 font-semibold">
          ITP Module - Y2S2
        </p>
      </div>
    </div>

    </OperationsManagerLayout>
  )
}
    
export default LogisticsDashboard