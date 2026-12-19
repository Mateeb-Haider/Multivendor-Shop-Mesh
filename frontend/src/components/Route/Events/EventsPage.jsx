import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { getAllEvents } from "../../../redux/actions/event";
import EventCard from "./EventCard";
import Loader from "../../Layout/Loader";
import styles from "../../../styles/styles";

const EventsPage = () => {
  const { allEvents, isLoading } = useSelector((state) => state.events);
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(getAllEvents());
  }, [dispatch]);

  if (isLoading) return <Loader />;

  // running events first, the one ending soonest on top
  const events = [...(allEvents || [])].sort((a, b) => {
    const now = Date.now();
    const aEnded = new Date(a.finish_date) < now;
    const bEnded = new Date(b.finish_date) < now;
    if (aEnded !== bEnded) return aEnded ? 1 : -1;
    return new Date(a.finish_date) - new Date(b.finish_date);
  });
  const [featured, ...rest] = events;

  return (
    <div className="bg-[#f6f6f5] py-8 800px:py-10">
      <div className={styles.section}>
        <div className="mb-6">
          <h1 className="text-[26px] 800px:text-[32px] font-[700] font-Roboto text-[#333]">
            Events &amp; Flash Deals
          </h1>
          <p className="text-gray-600 mt-1">
            Limited-time offers from our sellers. Grab them before the timer
            runs out.
          </p>
        </div>

        {!featured ? (
          <p className="text-center text-[20px] text-gray-600 py-16">
            No events yet. Check back soon!
          </p>
        ) : (
          <>
            <EventCard data={featured} variant="wide" />
            {rest.length > 0 && (
              <div className="grid grid-cols-1 800px:grid-cols-2 1300px:grid-cols-3 gap-6 mt-6">
                {rest.map((event) => (
                  <EventCard key={event._id} data={event} variant="grid" />
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default EventsPage;
