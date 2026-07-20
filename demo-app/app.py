from fastapi import FastAPI, Response
from prometheus_client import Counter, Histogram, generate_latest, CONTENT_TYPE_LATEST
import random, time

app = FastAPI()
app.state.broken = False

REQUEST_COUNT = Counter('http_requests_total', 'Total requests', ['status'])
REQUEST_LATENCY = Histogram('http_request_duration_seconds', 'Latency')

@app.get("/")
async def root():
    with REQUEST_LATENCY.time():
        time.sleep(random.uniform(0.01, 0.1))
        if app.state.broken or random.random() < 0.50:
            REQUEST_COUNT.labels(status='500').inc()
            return {"error": "internal error"}
        REQUEST_COUNT.labels(status='200').inc()
        return {"status": "ok"}
@app.get("/metrics")
async def metrics():
    return Response(generate_latest(), media_type=CONTENT_TYPE_LATEST)

@app.get("/break")
async def break_app():
    app.state.broken = True
    return {"status": "broken - errors will now spike above 5 percent"}

@app.get("/fix")
async def fix_app():
    app.state.broken = False
    return {"status": "fixed"}