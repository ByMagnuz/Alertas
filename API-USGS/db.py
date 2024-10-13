from sqlalchemy import create_engine, Column, Float, Integer, DateTime, String
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker

DATABASE_URL = "sqlite:///./sismos_usgs.db"  # Base de datos para USGS

engine = create_engine(
    DATABASE_URL, connect_args={"check_same_thread": False}  # Solo para SQLite
)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()

class SismoDB(Base):
    __tablename__ = "sismos_usgs"

    id = Column(Integer, primary_key=True, index=True)
    magnitud = Column(Float, nullable=False)
    fecha_hora = Column(DateTime, nullable=False)
    latitud_epicentro = Column(Float, nullable=False)
    longitud_epicentro = Column(Float, nullable=False)
    profundidad = Column(Float, nullable=False)
    fuente = Column(String, nullable=False, default="USGS")


Base.metadata.create_all(bind=engine)
