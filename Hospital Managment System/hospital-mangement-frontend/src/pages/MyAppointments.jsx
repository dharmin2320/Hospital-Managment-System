import React, { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AppContext } from "../context/AppContext";
import axios from "axios";
import { toast } from "react-toastify";
import { assets } from "../assets/assets";

const MyAppointments = () => {
  const { backendUrl, token } = useContext(AppContext);
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState([]);
  const [payment, setPayment] = useState("");

  const months = [
    "Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec",
  ];

  const slotDateFormat = (slotDate) => {
    const dateArray = slotDate.split("_");
    return dateArray[0] + " " + months[Number(dateArray[1])] + " " + dateArray[2];
  };

  const getUserAppointments = async () => {
    try {
      const { data } = await axios.get(backendUrl + "/api/user/appointments", {
        headers: { token },
      });
      setAppointments(data.appointments.reverse());
    } catch (error) {
      console.log(error);
      toast.error(error.message);
    }
  };

  const cancelAppointment = async (appointmentId) => {
    try {
      const { data } = await axios.post(
        backendUrl + "/api/user/cancel-appointment",
        { appointmentId },
        { headers: { token } }
      );
      if (data.success) {
        toast.success(data.message);
        getUserAppointments();
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      console.log(error);
      toast.error(error.message);
    }
  };

  const initPay = (order) => {
    const options = {
      key: import.meta.env.VITE_RAZORPAY_KEY_ID,
      amount: order.amount,
      currency: order.currency,
      name: "Appointment Payment",
      description: "Appointment Payment",
      order_id: order.id,
      receipt: order.receipt,
      handler: async (response) => {
        try {
          const { data } = await axios.post(
            backendUrl + "/api/user/verifyRazorpay",
            response,
            { headers: { token } }
          );
          if (data.success) {
            navigate("/my-appointments");
            getUserAppointments();
          }
        } catch (error) {
          console.log(error);
          toast.error(error.message);
        }
      },
    };
    const rzp = new window.Razorpay(options);
    rzp.open();
  };

  const appointmentRazorpay = async (appointmentId) => {
    try {
      const { data } = await axios.post(
        backendUrl + "/api/user/payment-razorpay",
        { appointmentId },
        { headers: { token } }
      );
      if (data.success) initPay(data.order);
      else toast.error(data.message);
    } catch (error) {
      console.log(error);
      toast.error(error.message);
    }
  };

  const appointmentStripe = async (appointmentId) => {
    try {
      const { data } = await axios.post(
        backendUrl + "/api/user/payment-stripe",
        { appointmentId },
        { headers: { token } }
      );
      if (data.success) window.location.replace(data.session_url);
      else toast.error(data.message);
    } catch (error) {
      console.log(error);
      toast.error(error.message);
    }
  };

  useEffect(() => {
    if (token) getUserAppointments();
  }, [token]);

  return (
    <div>
      <p className="pb-3 mt-12 text-lg font-medium text-gray-600 border-b">
        My appointments
      </p>
      <div>
        {appointments.map((item, index) => (
          <div
            key={index}
            className="grid grid-cols-[1fr_2fr] gap-4 sm:flex sm:gap-6 py-4 border-b"
          >
            <div>
              <img
                className="w-36 bg-[#EAEFFF]"
                src={item.docData.image}
                alt=""
              />
            </div>
            <div className="flex-1 text-sm text-[#5E5E5E]">
              <p className="text-[#262626] text-base font-semibold">
                {item.docData.name}
              </p>
              <p>{item.docData.speciality}</p>
              <p className="text-[#464646] font-medium mt-1">Address:</p>
              <p>{item.docData.address.line1}</p>
              <p>{item.docData.address.line2}</p>
              <p className="mt-1">
                <span className="text-sm text-[#3C3C3C] font-medium">
                  Date & Time:
                </span>{" "}
                {slotDateFormat(item.slotDate)} | {item.slotTime}
              </p>

              {/* Video Call Button */}
              {item.isOnlineAppointment && !item.cancelled && (
                <button
                  onClick={() => {
                    if (!item.payment) {
                      toast.error("Please complete payment before starting video call!");
                    } else if (item.isCompleted) {
                      toast.info("This video call is already completed.");
                    } else {
                      navigate(`/video-call/${item._id}`);
                    }
                  }}
                  className={`mt-2 text-sm font-medium px-3 py-1 rounded transition ${
                    item.isCompleted
                      ? "bg-gray-400 text-white cursor-not-allowed"
                      : item.payment
                      ? "bg-green-600 text-white hover:bg-green-700"
                      : "bg-yellow-500 text-white hover:bg-yellow-600"
                  }`}
                  disabled={item.isCompleted}
                >
                  {item.isCompleted
                    ? "Completed Video Call"
                    : item.payment
                    ? "Start Video Call"
                    : "Pay First to Start"}
                </button>
              )}
            </div>

            <div></div>
            <div className="flex flex-col gap-2 justify-end text-sm text-center">
              <p className="flex items-center justify-start gap-5 text-sm sm:min-w-48 py-2 px-3 border border-gray-300 rounded-lg bg-gray-50 text-gray-700 font-medium shadow-sm mx-auto">
                Type:{" "}
                {item.isOnlineAppointment ? (
                  <span className="bg-green-100 text-green-700 px-2 py-1 rounded-full font-semibold text-xs">
                    Video Call
                  </span>
                ) : (
                  <span className="bg-gray-100 text-gray-800 px-2 py-1 rounded-full font-semibold text-xs">
                    Offline
                  </span>
                )}
              </p>

              {!item.cancelled && !item.payment && !item.isCompleted && payment !== item._id && (
                <button
                  onClick={() => setPayment(item._id)}
                  className="text-[#696969] sm:min-w-48 py-2 border rounded hover:bg-primary hover:text-white transition-all duration-300"
                >
                  Pay Online
                </button>
              )}
              {!item.cancelled && !item.payment && !item.isCompleted && payment === item._id && (
                <>
                  <button
                    onClick={() => appointmentStripe(item._id)}
                    className="text-[#696969] sm:min-w-48 py-2 border rounded hover:bg-gray-100 hover:text-white transition-all duration-300 flex items-center justify-center"
                  >
                    <img className="max-w-20 max-h-5" src={assets.stripe_logo} alt="" />
                  </button>
                  <button
                    onClick={() => appointmentRazorpay(item._id)}
                    className="text-[#696969] sm:min-w-48 py-2 border rounded hover:bg-gray-100 hover:text-white transition-all duration-300 flex items-center justify-center"
                  >
                    <img className="max-w-20 max-h-5" src={assets.razorpay_logo} alt="" />
                  </button>
                </>
              )}
              {!item.cancelled && item.payment && !item.isCompleted && (
                <button className="sm:min-w-48 py-2 border rounded text-[#696969] bg-[#EAEFFF]">
                  Paid
                </button>
              )}
              {item.isCompleted && (
                <button className="sm:min-w-48 py-2 border border-green-500 rounded text-green-500">
                  Completed
                </button>
              )}

              {/* Cancel / Refund / Cancel Button */}
              {item.cancelled ? (
  <div
    className={`sm:min-w-56 px-4 py-2 border rounded-lg text-sm font-medium shadow-sm
      ${item.payment 
        ? "bg-yellow-50 text-yellow-700 border-yellow-300" 
        : "bg-red-50 text-red-600 border-red-300"
      }`}
  >
    {item.payment
      ? "❗ Cancelled - Refund will be processed within 24 hours."
      : "✖ Appointment Cancelled"}
  </div>
) : (
  !item.isCompleted && (
    <button
      onClick={() => cancelAppointment(item._id)}
      className="sm:min-w-48 px-4 py-2 border rounded-lg text-sm font-medium text-gray-600
                 hover:bg-red-600 hover:text-white hover:border-red-600 
                 transition-all duration-300 shadow-sm"
    >
      Cancel Appointment
    </button>
  )
)}

            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default MyAppointments;
