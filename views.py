import pyautogui
import time
import random
import string

def random_keystroke():
    key = random.choice(string.ascii_lowercase)
    pyautogui.press(key)

def random_mouse_move():
    x = random.randint(100, 600)
    y = random.randint(100, 600)
    pyautogui.moveTo(x, y, duration=0.5)

start = time.time()
duration = 4600  # 1 hr 15 min

while time.time() - start < duration:
    random_mouse_move()
    
    if random.randint(1, 4) == 2:  # occasional typing
        random_keystroke()
    
    time.sleep(random.randint(3, 10))


    # xbddnyvrknajgkwnzqudzkxzhtvcgjqjoptfvrkobgwtrtfpockukpbgvpvlkjmswczvamsscxfgszxkhfjfjfhtznyrvzttuwvrlbczjxoufktvbtohsjobsuudhcztubocqxsfodiyzcsmibbjndsnsgrxgafgucndxpqtdslqbentvlghsfplwalzmggqrmpyp



    # 