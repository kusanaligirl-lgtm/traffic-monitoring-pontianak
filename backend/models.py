from sqlalchemy import Column, Integer, String, Float, ForeignKey, DateTime
from sqlalchemy.orm import relationship
from datetime import datetime
from database import Base

class Intersection(Base):
    __tablename__ = "intersections"

    id = Column(String, primary_key=True, index=True) # e.g. "CCTV-001"
    name = Column(String, index=True)
    latitude = Column(Float)
    longitude = Column(Float)
    stream_url = Column(String) # HLS/RTSP mock URL

    logs = relationship("TrafficLog", back_populates="intersection")
    
class TrafficLog(Base):
    __tablename__ = "traffic_logs"

    id = Column(Integer, primary_key=True, index=True)
    intersection_id = Column(String, ForeignKey("intersections.id"))
    timestamp = Column(DateTime, default=datetime.utcnow)
    vehicle_count = Column(Integer)
    status = Column(String) # "NORMAL", "MODERATE", "MACET"
    confidence = Column(Float)

    intersection = relationship("Intersection", back_populates="logs")

class RoadSegment(Base):
    __tablename__ = "road_segments"
    
    id = Column(Integer, primary_key=True, index=True)
    source_node = Column(String, ForeignKey("intersections.id"))
    target_node = Column(String, ForeignKey("intersections.id"))
    distance_km = Column(Float)
    base_cost = Column(Float)
    current_cost = Column(Float) # Bisa meningkat drastis jika macet
