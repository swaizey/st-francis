"use client";

import { useEffect, useState, useRef } from "react";
import Image from "next/image";
import styles from "./PastoralTeam.module.css";
const team = [
  {
    image: "/father-francis.jpg",
    name: "Rev. Fr. Francis",
    role: "Parish Priest",
    description:
      "Our parish priest, providing spiritual leadership and guiding the community in faith, worship, and service.",
  },

  {
    image: "/father-joseph.jpg",
    name: "Rev. Fr. Joseph",
    role: "Assistant Parish Priest",
    description:
      "Supports the life of the parish through the celebration of the sacraments, ministry, and community outreach.",
  },

  {
    image: "/Fr-ben.jpg",
    name: "Fr. Ben",
    role:  "Parish Coordinator",
    description:
      "Coordinates parish activities and supports families, societies, and the wider parish community.",
  },

  {
    image: "/mr-peter.jpg",
    name: "Mr. Peter",
    role: "Parish Council Chairman",
    description:
      "Works with the parish leadership and community to support the growth and development of parish life.",
  },
];

const PastoralTeam = () => {
    const [activeIndex, setActiveIndex] = useState(0);

  const membersRef = useRef([]);


  useEffect(() => {

    const observer = new IntersectionObserver(

      (entries)=>{

        entries.forEach((entry)=>{

          if(entry.isIntersecting){

            const index = Number(
              entry.target.dataset.index
            );

            setActiveIndex(index);

          }

        });

      },

      {
        threshold:0.55
      }

    );


    membersRef.current.forEach((member)=>{

      if(member){

        observer.observe(member);

      }

    });


    return ()=>observer.disconnect();


  },[]);

  return (
    <section className={styles.section}>

      <div className={styles.heading}>

        <p className={styles.label}>
          OUR SHEPHERDS
        </p>

        <h2>
          Pastoral Team
        </h2>

        <p className={styles.intro}>
          Meet the people who serve our parish community,
          guiding us in faith, fellowship, and service.
        </p>

      </div>


      <div className={styles.team}>

        {team.map((person, index) => (

 <article

  ref={(el)=> membersRef.current[index] = el}

  data-index={index}

  className={`${styles.member} ${
    activeIndex === index ? styles.active : ""
  }`}

  key={person.name}

>

  {/* Portrait */}

  <div className={styles.portraitWrapper}>

    <div className={styles.portrait}>

      <Image
        src={person.image}
        alt={person.name}
        fill
        sizes="180px"
      />

    </div>

  </div>


  {/* Information */}

  <div className={styles.info}>

    <span className={styles.number}>
      0{index + 1}
    </span>


    <p className={styles.role}>
      {person.role}
    </p>


    <h3>
      {person.name}
    </h3>


    <p className={styles.description}>
      {person.description}
    </p>


    <a
      href="#"
      className={styles.more}
    >
      View Profile →
    </a>


  </div>


</article>

        ))}

      </div>

    </section>
  );
};

export default PastoralTeam;