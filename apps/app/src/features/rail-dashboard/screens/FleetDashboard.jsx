"use client";

import { Fragment, useState } from 'react'
import { trains, getCarriagesByTrain } from '../data/mockData'
import { CarriageDetailsModal } from '../components/CarriageDetailsModal'
import { DocumentEditor } from '@/features/document-editor/components/DocumentEditor'
// import { DocumentWorkspace } from '../components/DocumentWorkspace'

// --- CONFIGURATION ---
const statusConfig = {
  healthy: { dot: 'bg-emerald-400', text: 'text-emerald-600', progress: 'bg-emerald-500', label: 'Healthy', bg: 'status-healthy' },
  warning: { dot: 'bg-amber-400', text: 'text-amber-600', progress: 'bg-amber-500', label: 'Warning', bg: 'status-warning' },
  critical: { dot: 'bg-red-400', text: 'text-red-600', progress: 'bg-red-500', label: 'Critical', bg: 'status-critical' },
}

const RAIL_TIE_BACKGROUND =
  'repeating-linear-gradient(90deg, #475569 0px, #475569 10px, transparent 10px, transparent 22px)'

// --- WHEEL COMPONENT (Rounded and lightened) ---
const TrainBogie = ({ className }) => (
  // Use rounded-full for the wheel cluster, changed bg-slate-800 -> bg-slate-500
  <div className={`absolute -bottom-3 flex gap-1 bg-slate-600 p-1.5 rounded-full z-10 shadow-sm ${className}`}>
    <div className="w-4 h-4 rounded-full bg-slate-200 border-[3px] border-slate-600" />
    <div className="w-4 h-4 rounded-full bg-slate-200 border-[3px] border-slate-600" />
  </div>
)

export function FleetDashboard() {
  const [modalOpen, setModalOpen] = useState(false)
  const [selectedTrain, setSelectedTrain] = useState(null)
  const [selectedCarriage, setSelectedCarriage] = useState(null)

  const openModal = (train, carriage) => {
    setSelectedTrain(train)
    setSelectedCarriage(carriage)
    setModalOpen(true)
  }

  const closeModal = () => {
    setModalOpen(false)
    setSelectedTrain(null)
    setSelectedCarriage(null)
  }

  return (
    <section className="space-y-12 pb-12">
      {/* FLEET HEADER */}
      <div className="flex justify-between items-end">
        <h2 className="text-2xl font-bold text-slate-800">Live Train Fleet</h2>
      </div>

      {/* FLEET LIST */}
      <div className="space-y-16">
        {trains.map((train) => {
          const config = statusConfig[train.status]
          const carriages = getCarriagesByTrain(train.id)

          return (
            <div key={train.id} className="relative bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">

              {/* Train Header */}
              <div className="flex items-center justify-between mb-6 border-b border-slate-100 pb-4">
                <div className="flex items-center gap-3">
                  <div className={`w-3 h-3 rounded-full ${config.dot} animate-pulse`} />
                  <h3 className="text-xl font-bold text-slate-800">{train.name} <span className="text-sm font-normal text-slate-500 ml-2">(ID: {train.id})</span></h3>
                </div>

                <div className="flex items-center gap-6">
                  <div className="text-right">
                    <p className="text-xs text-slate-500 uppercase font-bold tracking-wider">Efficiency</p>
                    <p className="font-bold text-slate-800">{train.efficiency}%</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-slate-500 uppercase font-bold tracking-wider">Issues</p>
                    <p className={`font-bold ${config.text}`}>{train.openIssues}</p>
                  </div>

                </div>
              </div>

              {/* Train Visualization Area */}
              <div className="relative pt-4">
                {/* Scroll Wrapper */}
                <div className="overflow-x-auto scrollbar-thin scrollbar-thumb-slate-300">
                  <div className="flex items-end gap-0 relative w-max min-w-full px-4 pb-[20px] pt-2">

                    {/* ACTUAL RAILWAY TRACKS */}
                    <div className="absolute bottom-0 left-0 right-0 z-0 flex flex-col pointer-events-none h-[16px]">
                      <div className="w-full h-[4px] bg-slate-400 border-b border-slate-500 shadow-sm" />
                      <div
                        className="w-full h-[6px] mt-[1px]"
                        style={{ backgroundImage: RAIL_TIE_BACKGROUND }}
                      />
                      <div className="w-full h-[4px] bg-slate-200/80 rounded-full mt-[1px]" />
                    </div>

                    {/* LOCOMOTIVE (Electric Locomotive - Aerodynamic Design) */}
                    <div className="relative flex-shrink-0 h-40 w-64 group transition-transform hover:-translate-y-1 z-10 block">

                      {/* 1. HULL: Streamlined locomotive hull */}
                      <div className={`absolute inset-0 border-2 ${config.bg} rounded-tl-[100px] rounded-bl-2xl rounded-r-lg overflow-hidden shadow-md flex flex-col`}>

                        {/* Windshield - Large and sloped */}
                        <div className="absolute top-2 left-7 w-24 h-14 bg-slate-800/90 rounded-tl-[80px] rounded-tr-md rounded-bl-lg border-r-2 border-b-2 border-slate-700/50 shadow-inner flex items-center justify-center">
                          {/* Glare effect on windshield */}
                          <div className="absolute top-2 right-4 w-8 h-1 bg-white/20 rounded-full rotate-[-10deg]" />
                        </div>

                        {/* Headlights - Distinctive to modern electric trains */}
                        <div className="absolute bottom-6 left-6 flex gap-3">
                          <div className="w-4 h-2 bg-amber-200 rounded-full shadow-[0_0_8px_rgba(251,191,36,0.8)]" />
                          <div className="w-4 h-2 bg-amber-200 rounded-full shadow-[0_0_8px_rgba(251,191,36,0.8)]" />
                        </div>

                        {/* Decorative speed stripes */}
                        <div className="absolute top-20 left-12 right-0 h-1 bg-white/30" />
                        <div className="absolute top-[88px] left-20 right-0 h-1 bg-white/20" />

                        <div className="flex-1" />

                        {/* Chassis */}
                        <div className="h-3 w-full bg-slate-500 border-t border-slate-400" />
                      </div>

                      {/* 2. PANTOGRAPH: Essential detail for electric trains */}
                      <div className="absolute -top-6 left-1/2 w-12 h-8 pointer-events-none">
                        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-8 h-1 bg-slate-600" />
                        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-1 h-6 bg-slate-500 origin-bottom rotate-[30deg]" />
                        <div className="absolute bottom-5 left-[60%] w-6 h-1 bg-slate-400 -rotate-[60deg]" />
                        <div className="absolute top-0 left-[35%] w-8 h-0.5 bg-slate-700 shadow-sm" />
                      </div>

                      {/* 3. WHEELS */}
                      <TrainBogie className="left-[25%]" />
                      <TrainBogie className="right-[15%]" />
                    </div>

                    {/* CARRIAGES AND REAR HULL */}
                    {carriages.map((carriage, index) => {
                      const carriageConfig = statusConfig[carriage.status]
                      const isLast = index === carriages.length - 1
                      const shapeClasses = isLast ? "rounded-r-[3rem] rounded-l-lg" : "rounded-lg"

                      return (
                        <Fragment key={carriage.id}>
                          {/* Coupling */}
                          <div className="w-4 h-3 bg-slate-600 mb-6 flex-shrink-0 border-y border-slate-500 shadow-sm z-0" />

                          {/* Carriage Body */}
                          {/* Similar to locomotive */}
                          <div
                            className="relative flex-shrink-0 h-40 w-44 cursor-pointer transition-transform hover:-translate-y-1 group z-10 block"
                            onClick={() => openModal(train, carriage)}
                          >

                            {/* LAYER 1: CARRIAGE HULL */}
                            <div className={`absolute inset-0 border-2 ${carriageConfig.bg} ${shapeClasses} overflow-hidden shadow-md flex flex-col`}>
                              <div className="absolute top-6 left-0 right-0 px-4 flex gap-2">
                                <div className="flex-1 h-8 bg-slate-800/60 rounded-sm border border-slate-600" />
                                <div className="flex-1 h-8 bg-slate-800/60 rounded-sm border border-slate-600" />
                                {!isLast && <div className="flex-1 h-8 bg-slate-800/60 rounded-sm border border-slate-600" />}
                              </div>
                              <div className="absolute inset-0 mt-16 px-4 py-2 flex flex-col justify-end pb-5 pointer-events-none">
                                <div className="flex justify-between items-end mb-2">
                                  <span className="text-[10px] font-bold text-slate-700 bg-white/50 px-1.5 py-0.5 rounded">{carriage.type}</span>
                                </div>
                                <div className="space-y-1">
                                  <div className="flex justify-between items-center text-[9px] text-slate-600">
                                    <span>Issues</span>
                                    <span className="font-bold">{carriage.issues}</span>
                                  </div>
                                  <div className="h-1.5 bg-slate-200 rounded-full overflow-hidden">
                                    <div className={`h-full ${carriageConfig.progress} rounded-full`} style={{ width: `${Math.min(carriage.issues * 20, 100)}%` }} />
                                  </div>
                                </div>
                              </div>

                              {/* Empty space push */}
                              <div className="flex-1" />

                              {/* Carriage Chassis */}
                              <div className="h-3 w-full bg-slate-500 border-t border-slate-400" />
                            </div>

                            {/* LAYER 2: WHEELS */}
                            <TrainBogie className="left-[15%]" />
                            <TrainBogie className="right-[15%]" />
                          </div>
                        </Fragment>
                      )
                    })}
                  </div>
                </div>

              </div>
            </div>
          )
        })}
      </div>

      {/* Modal Component */}
      <CarriageDetailsModal
        isOpen={modalOpen}
        onClose={closeModal}
        train={selectedTrain}
        carriage={selectedCarriage}
      />
    </section>
  )
}
