"use client";

import { useParams, useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getMeeting } from "@/src/data/years";


export default function MeetingPage() {
  const params = useParams();
  const router = useRouter();
  const meetingSlug = params.meeting as string;

  const meeting = getMeeting(meetingSlug);

  if (!meeting) {
    return (
      <div className="pt-16 min-h-screen bg-paper text-ink flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-4xl font-bold mb-4">meeting not found</h1>
          <p className="text-ink/70 mb-8">that meeting doesn&apos;t exist</p>
          <button
            onClick={() => router.push('/projects')}
            className="inline-flex items-center px-6 py-3 bg-brown-red hover:bg-brown-red/90 text-white font-semibold rounded-lg transition-all"
          >
            <ArrowLeft size={18} className="mr-2" />
            back to projects
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-16 min-h-screen bg-paper">
      {/* Header */}
      <section className="py-8 border-b border-ink/15">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-ink mb-2">{meeting.title}</h1>
              <p className="text-ink/70">{meeting.date}</p>
            </div>
            <button
              onClick={() => router.push('/projects')}
              className="inline-flex items-center px-6 py-3 bg-brown-red hover:bg-brown-red/90 text-white font-semibold rounded-lg transition-all"
            >
              <ArrowLeft size={18} className="mr-2" />
              back to projects
            </button>
          </div>
          <p className="text-ink/70 mt-4">{meeting.description}</p>
        </div>
      </section>

      {/* PDF Viewer */}
      <section className="py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-xl overflow-hidden shadow-2xl">
            {meeting.pdf ? (
              <embed
              src={meeting.pdf}
              type="application/pdf"
              width="100%"
              height="800px"
              className="w-full"
              />
            ) : (
              <p className="p-10 text-center opacity-70">slides for this meeting aren&apos;t up yet</p>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}