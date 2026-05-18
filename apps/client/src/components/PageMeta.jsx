import { useEffect } from "react";


export default function PageMeta({ title, description }) {
  useEffect(() => {

    if (title) {
      document.title = `Worldwide Greeter - ${title}`;
    }


    if (description) {
      const metaDesc = document.querySelector("meta[name='description']");
      if (metaDesc) {

        metaDesc.setAttribute("content", description);
      } else {
        // Create a new meta description tag if none exists
        const newMeta = document.createElement("meta");
        newMeta.name = "description";
        newMeta.content = description;
        document.head.appendChild(newMeta);
      }
    }
  }, [title, description]); 

  return null; 
}
