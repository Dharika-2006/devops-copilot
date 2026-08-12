from opentelemetry import trace
from opentelemetry.sdk.trace import TracerProvider
from opentelemetry.sdk.trace.export import BatchSpanProcessor
from opentelemetry.exporter.otlp.proto.grpc.trace_exporter import OTLPSpanExporter
from opentelemetry.instrumentation.fastapi import FastAPIInstrumentor
from opentelemetry.sdk.resources import Resource
import os

JAEGER_ENDPOINT = os.getenv("JAEGER_ENDPOINT", "http://localhost:4317")

resource = Resource.create({"service.name": "devops-copilot"})
provider = TracerProvider(resource=resource)
exporter = OTLPSpanExporter(endpoint=JAEGER_ENDPOINT, insecure=True)
processor = BatchSpanProcessor(exporter)
provider.add_span_processor(processor)
trace.set_tracer_provider(provider)

def get_tracer(name: str):
    return trace.get_tracer(name)

def instrument_app(app):
    FastAPIInstrumentor.instrument_app(app)