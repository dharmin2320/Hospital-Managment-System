import React from 'react'
import { useContext, useEffect } from 'react'
import { DoctorContext } from '../../context/DoctorContext'
import { AppContext } from '../../context/AppContext'
import { assets } from '../../assets/assets'
import { useNavigate } from 'react-router-dom'

const DoctorAppointments = () => {

  const { dToken, appointments, getAppointments, cancelAppointment, completeAppointment } = useContext(DoctorContext)
  const { slotDateFormat, calculateAge, currency } = useContext(AppContext)
  const navigate = useNavigate()

  useEffect(() => {
    if (dToken) {
      getAppointments()
    }
  }, [dToken])

  return (
    <div className='w-full max-w-6xl m-5 '>

      <p className='mb-3 text-lg font-medium'>All Appointments</p>

      <div className='bg-white border rounded text-sm max-h-[80vh] overflow-y-scroll'>
        {/* Header Row */}
        <div className='max-sm:hidden grid grid-cols-[0.5fr_2fr_1fr_1fr_2fr_1fr_1fr_1fr] gap-1 py-3 px-6 border-b font-medium text-gray-600'>
          <p>#</p>
          <p>Patient</p>
          <p>Payment</p>
          <p>Age</p>
          <p>Date & Time</p>
          <p>Fees</p>
          <p>Action</p>
          <p>Type</p>
        </div>

        {/* Data Rows */}
        {appointments.map((item, index) => (
          <div
            key={index}
            className='flex flex-wrap justify-between max-sm:gap-4 sm:grid grid-cols-[0.5fr_2fr_1fr_1fr_2fr_1fr_1fr_1fr] gap-1 items-center text-gray-600 py-3 px-6 border-b hover:bg-gray-50'
          >
            {/* Index */}
            <p className='max-sm:hidden text-center'>{index + 1}</p>

            {/* Patient */}
            <div className='flex items-center gap-2'>
              <img src={item.userData.image} className='w-8 h-8 rounded-full object-cover' alt="" />
              <p className='truncate'>{item.userData.name}</p>
            </div>

            {/* Payment */}
            <div>
              <p className='text-xs inline border border-primary px-2 rounded-full'>
                {item.payment ? 'Online' : 'Cash'}
              </p>
            </div>

            {/* Age */}
            <p className='max-sm:hidden text-center w-fit'>
              {item.userData.dob ? calculateAge(item.userData.dob) : 'N/A'}
            </p>

            {/* Date & Time */}
            <p className='text-center flex-auto w-fit mr-2'>
              {slotDateFormat(item.slotDate)}, {item.slotTime}
            </p>

            {/* Fees */}
            <p className='text-center w-fit'>
              {currency}{item.amount}
            </p>

            {/* Action */}
            <div className='flex justify-center gap-2 w-fit'>
              {item.cancelled ? (
                <p className='text-red-400 text-xs font-medium'>Cancelled</p>
              ) : item.isCompleted ? (
                <p className='text-green-500 text-xs font-medium'>Completed</p>
              ) : (
                <>
                  <img
                    onClick={() => cancelAppointment(item._id)}
                    className='w-8 h-8 cursor-pointer'
                    src={assets.cancel_icon}
                    alt="Cancel"
                  />
                  <img
                    onClick={() => completeAppointment(item._id)}
                    className='w-8 h-8 cursor-pointer'
                    src={assets.tick_icon}
                    alt="Complete"
                  />
                  {/* Video Call Button */}
                  
                </>
              )}
            </div>

            {/* Type */}
         {/* Type */}
<p className='text-center text-gray-700 font-medium text-sm w-fit'>
  {item.isOnlineAppointment ? (
    <button
      onClick={() =>
        navigate(`/video-call/${item._id}`, {
          state: { isCaller: true },
        })
      }
      className={`text-white px-2 py-1 rounded transition text-xs ${
        item.isCompleted
          ? 'bg-gray-400 cursor-not-allowed'
          : 'bg-green-600 hover:bg-green-700'
      }`}
      disabled={item.isCompleted}
    >
      Video Call
    </button>
  ) : (
    'Offline'
  )}
</p>


          </div>
        ))}
      </div>
    </div>
  )
}

export default DoctorAppointments
