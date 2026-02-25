import './App.css'
import VideoPlayer from './VideoPlayer'
import { useState } from "react"

function App() {

 const lessonId =
 "b4d75d8f-b81d-4030-a561-dbad1c4e5d44/"

 /*
   Default Quality = 480
 */

 const [quality,setQuality] =
 useState("480")

 return (

   <>
     <h1>DASH Streaming Player</h1>


     {/* Quality Selector */}

     <div style={{marginBottom:"20px"}}>

       <strong>Select Quality:</strong>

       <button
        onClick={()=>setQuality("480")}
        style={{marginLeft:"10px"}}
       >
        480p
       </button>

       <button
        onClick={()=>setQuality("360")}
        style={{marginLeft:"10px"}}
       >
        360p
       </button>

     </div>


     <VideoPlayer

       lessonId={lessonId}

       quality={quality}

     />

   </>

 )

}

export default App