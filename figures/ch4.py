from ch2 import keyboard_scale
MINOR = [2, 1, 2, 2, 1, 2, 2]
DEGS = ["1", "2", "♭3", "4", "5", "♭6", "♭7"]
keyboard_scale("ch4_c_minor", 0, ["C", "D", "E♭", "F", "G", "A♭", "B♭"], 8, MINOR, DEGS)
keyboard_scale("ch4_a_minor", 9, ["A", "B", "C", "D", "E", "F", "G"], 13, MINOR, DEGS, crop=5)
print("done")
