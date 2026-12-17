import Link from "next/link";
import { BadgeCheck, MapPin, Star } from "lucide-react";
import type { Doctor } from "../lib/constants";
import { bdt } from "../lib/constants";
import BookmarkButton from "./BookmarkButton";

export function DoctorAvatar({ doctor, size = 74 }: { doctor: Doctor; size?: number }) {
  if (doctor.image) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img className="avatar-img" src={doctor.image} alt={doctor.name} style={{ width: size, height: size }} />;
  }
  return (
    <div className="avatar-dot" style={{ width: size, height: size, fontSize: size * 0.38 }}>
      {doctor.name.replace(/^Dr\. med\.\s*/, "").replace(/^Dr\.\s*/, "").charAt(0).toUpperCase()}
    </div>
  );
}

export default function DoctorCard({ doctor }: { doctor: Doctor }) {
  const href = `/doctors/${doctor.slug || doctor._id}`;
  return (
    <article className="card doctor">
      <div className="doctor-top">
        <DoctorAvatar doctor={doctor} />
        <div>
          <h3>{doctor.name}</h3>
          <div className="meta">
            {doctor.specialty}
            <br />
            <MapPin size={13} style={{ verticalAlign: -2 }} /> {doctor.location}
            {doctor.experience ? <> · {doctor.experience}</> : null}
          </div>
        </div>
      </div>
      <div className="badges">
        {doctor.verified && (
          <span className="badge"><BadgeCheck size={13} /> Verified</span>
        )}
        {Number(doctor.rating) > 0 && (
          <span className="badge badge-neutral">
            <span className="star"><Star size={13} fill="currentColor" /></span>
            {Number(doctor.rating).toFixed(1)}
            {doctor.reviews ? ` (${doctor.reviews})` : ""}
          </span>
        )}
        <span className="badge badge-neutral">{doctor.specialty}</span>
      </div>
      {doctor.clinic && <p className="meta" style={{ margin: "0 0 14px" }}>{doctor.clinic}</p>}
      <div className="card-foot">
        <span className="fee">{bdt(doctor.fee)}</span>
        <span style={{ flex: 1 }} />
        <BookmarkButton doctorId={doctor._id} doctorName={doctor.name} />
        <Link className="btn btn-primary btn-sm" href={href}>View &amp; Book</Link>
      </div>
    </article>
  );
}
