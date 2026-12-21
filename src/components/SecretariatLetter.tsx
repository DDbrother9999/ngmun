import Image from "next/image";
import { CONFERENCE } from "@/config/features";
import { secretariesGeneral } from "@/StaffData/Staff";
import Portrait from "./Portrait";

export default function SecretariatLetter() {
  return (
    <section className="grid gap-10 md:grid-cols-3 md:gap-12">
      <div className="md:col-span-2">
        <h2 className="text-2xl md:text-3xl font-bold text-black">
          Letter from the Secretariat
        </h2>

        <div className="mt-6 space-y-4 text-gray-700 text-sm md:text-base leading-relaxed">
          <p>Esteemed Delegates and Faculty Advisors,</p>
          <p>
            It is my greatest honor and privilege to welcome you all to the ninth session of the Noble and Greenough Model United Nations Conference, scheduled for May 2nd, 2027! Along with an incredible secretariat, I could not be more excited to show you all how special NGMUN is.
          </p>
          <p>
            My name is Seynabou Seck, and I am thrilled to be serving as one of your Secretary Generals this year. I am currently a senior at the Noble and Greenough School, and some of my favorite classes include European History and French. Outside of academics, I serve as the Student Government Co-President of the School, and I am involved in a multitude of affinity spaces and clubs, including Model UN!
          </p>
          <p>
            My Model UN career began when I was a seventh-grader at Nobles, and I have been in love with MUN ever since. I vividly remember my very first conference—I was Germany in a General Assembly committee, over Zoom. Since then, I have looked forward to every following conference, where I have developed my abilities to collaborate with others, negotiate between blocs, and learn what it means to be a global diplomat.
          </p>
          <p>
            It is during NGMUN that I hope delegates lean into exactly that. How to problem-solve, how to work together, how to practice diplomacy. The entire NGMUN staff is hopeful that delegates soak in these factors at this year’s conference.
          </p>
          <p>
            As it enters its ninth year, NGMUN has grown tremendously, spanning from 30 delegates in its first year to over 100 in its last. We hope NGMUN IX will be the best one held thus far, giving delegates a conference to remember for years to come.
          </p>
          <p>
            If you have any questions regarding NGMUN, we highly encourage you to visit our website or contact us at{" "}
            <a href={`mailto:${CONFERENCE.email}`} className="text-[#4A90E2] hover:text-[#357ABD]">
              {CONFERENCE.email}
            </a>{" "}
            with any inquiries.
            <br />
            We can not wait for conference day on May 2nd!
          </p>
        </div>

        <div className="mt-8 flex flex-col items-end text-right text-sm md:text-base text-gray-700">
          <Image
            src="/signatures/Seynabou_Seck.png"
            alt="Seynabou Seck's signature"
            width={1481}
            height={286}
            className="h-auto w-44 md:w-52"
          />
          <p className="mt-3 leading-relaxed">
            Seynabou Seck
            <br />
            Secretary-General
            <br />
            Noble and Greenough Model United Nations 2027
          </p>
        </div>
      </div>

      <div className="order-first md:sticky md:top-28 self-start">
        <div className="grid grid-cols-2 gap-4 md:grid-cols-1 md:gap-8">
          {secretariesGeneral.map((member) => (
            <figure key={member.name}>
              <Portrait src={member.image} alt={member.name} sizes="(max-width: 768px) 50vw, 280px" />
              <figcaption className="mt-3 text-sm text-black">
                <span className="block font-bold">{member.name}</span>
                <span className="text-[#4A90E2]">{member.role}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
