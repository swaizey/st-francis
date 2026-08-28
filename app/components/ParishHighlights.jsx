import Link from "next/link";
import {
  CalendarDays,
  Church,
  ClipboardList,
  Clock,
  Baby,
  Heart,
  Calendar,
  Users,
  Crown,
  BookOpen,
  Phone,
  HandHeart
} from "lucide-react";

import styles from "./ParishHighlights.module.css";


const ParishHighlights = () => {


const cards = [

  {
    theme: "light",

    icon: <CalendarDays />,

    title: "Mass & Sacraments",

    viewMore: "/mass",

    items: [
      {
        name:"Days of Mass",
        icon:<Calendar />
      },
      {
        name:"Mass Times",
        icon:<Clock />
      },
      {
        name:"Baptism",
        icon:<Baby />
      },
      {
        name:"Weddings",
        icon:<Heart />
      }
    ]
  },


  {
    theme:"brown",

    icon:<Church />,

    title:"Upcoming Events",

    viewMore:"/events",

    items:[
      {
        name:"Harvest",
        icon:<Users />
      },
      {
        name:"Parish Retreat",
        icon:<BookOpen />
      },
      {
        name:"Family Week",
        icon:<Heart />
      },
      {
        name:"Christ The King",
        icon:<Crown />
      }
    ]

  },


  {
    theme:"green",

    icon:<ClipboardList />,

    title:"Parish Tasks",

    viewMore:"/services",

    items:[
      {
        name:"Book Mass",
        icon:<CalendarDays />
      },
      {
        name:"Contact Us",
        icon:<Phone />
      },
      {
        name:"Visiting Hours",
        icon:<Clock />
      },
      {
        name:"Support Parish",
        icon:<HandHeart />
      }
    ]

  }

];



  return (

    <section className={styles.section}>

      <div className={styles.container}>


        {cards.map((card,index)=>(

          <div
            key={index}
            className={`${styles.card} ${styles[card.theme]}`}
          >


            <div className={styles.mainIcon}>
              {card.icon}
            </div>


            <h3>
              {card.title}
            </h3>



       <ul>

{card.items.map((item)=>(

<li key={item.name}>

<span>
{item.icon}
</span>

<Link href="#">
{item.name}
</Link>

</li>

))}

</ul>


<Link 
 href={card.viewMore}
 className={styles.viewMore}
>
 View More →
</Link>


          </div>

        ))}


      </div>

    </section>

  );
};


export default ParishHighlights;