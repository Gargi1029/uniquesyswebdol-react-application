'use client';

export function AboutImage() {
  return (
    <div className="relative h-80 rounded-lg overflow-hidden border border-border">
      <img
        src="/ubs-headquarters-facility.jpg"
        alt="UBS Headquarters manufacturing facility in Barrie, Ontario, Canada"
        className="w-full h-full object-cover"
        loading="lazy"
        onError={(e) => {
          console.warn('Failed to load about page headquarters image');
          e.currentTarget.src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100' height='100'%3E%3Crect fill='%23e5e7eb' width='100' height='100'/%3E%3C/svg%3E";
        }}
      />
    </div>
  );
}
