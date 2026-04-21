from pydantic import BaseModel
from typing import Optional
class ActivityRecord(BaseModel):
    username: int
    website_domain: str
    day_of_month: str  # formatted as YYYY-MM-DD

class ActivityResponse(BaseModel):
    data: list[ActivityRecord]
    page: int
    page_size: int
    count: int

class TopWebsite(BaseModel):
    website_domain: str
    visits: int