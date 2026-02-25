import express from "express"
import cors from "cors"
import multer from "multer"
import { v4 as uuidv4 } from "uuid"
import fs from "fs"
import { exec } from "child_process"

const app = express()

// Storage
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "./uploads")
  },
  filename: function (req, file, cb) {
    cb(null, file.fieldname + "-" + uuidv4() + ".mp4")
  }
})

const upload = multer({ storage })

app.use(cors())

app.use(express.json())

// ⭐ Important for DASH
app.use("/uploads", express.static("uploads", {

  setHeaders: (res, path) => {

    if (path.endsWith(".mpd"))
      res.setHeader("Content-Type", "application/dash+xml")

    if (path.endsWith(".m4s"))
      res.setHeader("Content-Type", "video/iso.segment")

  }

}))

app.get("/", (req, res) => {
  res.json({ message: "Server running" })
})

app.post("/upload", upload.single('file'), function (req, res) {

  const lessonId = uuidv4()
  const videoPath = req.file.path

  const baseOutput = `./uploads/courses/${lessonId}`

  const path360 = `${baseOutput}/360`
  const path480 = `${baseOutput}/480`

  fs.mkdirSync(path360, { recursive: true })
  fs.mkdirSync(path480, { recursive: true })

  console.log("Processing video:", videoPath)

  /*
    360p DASH
  */

  const dash360 = `${path360}/manifest.mpd`

  const command360 = `
ffmpeg -i ${videoPath} \
-vf scale=640:360 \
-c:v libx264 \
-c:a aac \
-b:v 800k \
-b:a 96k \
-use_template 1 \
-use_timeline 1 \
-init_seg_name init-\\$RepresentationID\\$.m4s \
-media_seg_name chunk-\\$RepresentationID\\$-\\$Number\\$.m4s \
-seg_duration 4 \
-f dash \
${path360}/manifest.mpd
`;

  /*
    480p DASH
  */

  const dash480 = `${path480}/manifest.mpd`

  const command480 = `
ffmpeg -i ${videoPath} \
-vf scale=854:480 \
-c:v libx264 \
-c:a aac \
-b:v 1200k \
-b:a 128k \
-use_template 1 \
-use_timeline 1 \
-init_seg_name init-\\$RepresentationID\\$.m4s \
-media_seg_name chunk-\\$RepresentationID\\$-\\$Number\\$.m4s \
-seg_duration 4 \
-f dash \
${path480}/manifest.mpd
`;

  exec(command360, (err1) => {

    if (err1) {
      console.log("360p error", err1)
      return res.status(500).send("360p failed")
    }
    exec(command480, (err2) => {
      if (err2) {
        console.log("480p error", err2)
        return res.status(500).send("480p failed")
      }
      res.json({
        message: "DASH created",
        lessonId,
        videos: {
          "360": `http://localhost:8000/uploads/courses/${lessonId}/360/manifest.mpd`,
          "480": `http://localhost:8000/uploads/courses/${lessonId}/480/manifest.mpd`
        }
      })
    })
  })

})

app.listen(8000, () => {
  console.log("Server running 8000")
})