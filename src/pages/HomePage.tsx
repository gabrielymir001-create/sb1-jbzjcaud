import Hero from '../components/Hero';
import Services from '../components/Services';
import BookingForm from '../components/BookingForm';
import MyAppointments from '../components/MyAppointments';
import MySubscription from '../components/MySubscription';
import Location from '../components/Location';

export default function HomePage() {
  return (
    <>
      <Hero />
      <Services />
      <BookingForm />
      <MySubscription />
      <MyAppointments />
      <Location />
    </>
  );
}
