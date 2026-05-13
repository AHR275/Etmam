import completeTask from "./completeTask.mp3";
function createSound(path, volume = 1) {
    const audio = new Audio(path);
    audio.volume = volume;

    return {
        play() {
            audio.currentTime = 0;
            audio.play();
        },

        pause() {
            audio.pause();
        },

        element: audio
    };
}

export const taskSounds = {
    complete: createSound(completeTask, 0.3),
    // hover: createSound("/sounds/ui/hover.mp3", 0.2),
};
