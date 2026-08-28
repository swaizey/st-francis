import Image from "next/image";
import styles from "./Activities.module.css";


const activities = [
  {
    image: "/activity1.jpg",
    title: "Holy Mass Celebration",
    description:
      "Our parish community gathers in prayer and worship through the celebration of the Eucharist."
  },

  {
    image: "/activity2.jpg",
    title: "Parish Family Gathering",
    description:
      "Building friendship and unity through fellowship and community activities."
  },

  {
    image: "/activity3.jpg",
    title: "Youth Ministry",
    description:
      "Supporting young people in faith, service, and spiritual growth."
  },

  {
    image: "/activity4.jpg",
    title: "Charity & Outreach",
    description:
      "Serving Christ through caring for the poor and those in need."
  }
];


const Activities = () => {


  return (

    <section className={styles.activities}>


      <div className={styles.wrapper}>


        {/* LEFT TEXT */}

        <div className={styles.content}>


          <p className={styles.label}>
            PARISH LIFE
          </p>


          <h2>
            A Living Community
            <br/>
            of Faith
          </h2>


          <p>
            Experience the moments that define St. Francis Parish,
            from worship and celebrations to service and fellowship.
          </p>


        </div>



        {/* RIGHT STICKY IMAGES */}

        <div className={styles.images}>


          {activities.map((item,index)=>(

            <div 
              className={styles.activity}
              key={index}
            >


              <Image
                src={item.image}
                alt={item.title}
                fill
                sizes="100vw"
              />


              <div className={styles.overlay}>


                <h3>
                  {item.title}
                </h3>


                <p>
                  {item.description}
                </p>


              </div>


            </div>

          ))}


        </div>


      </div>


    </section>

  );
};


export default Activities;