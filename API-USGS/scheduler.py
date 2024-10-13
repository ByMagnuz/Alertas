from apscheduler.schedulers.background import BackgroundScheduler
from sismos_usgs import actualizar_sismos_usgs
from datetime import datetime
import time

def iniciar_scheduler():
    scheduler = BackgroundScheduler()
    # Programar la tarea para que se ejecute cada 1 minuto
    scheduler.add_job(actualizar_sismos_usgs, 'interval', minutes=1, next_run_time=datetime.utcnow())
    scheduler.start()

    print("Scheduler iniciado para API_USGS.")

    try:
        while True:
            time.sleep(2)
    except (KeyboardInterrupt, SystemExit):
        scheduler.shutdown()
        print("Scheduler detenido.")
