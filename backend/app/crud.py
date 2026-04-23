import pandas as pd
from .database import get_connection

def fetch_activities(username=None, start_date=None, end_date=None, page=1, page_size=50):
    conn = get_connection()

    # Build the base WHERE clause shared by both queries
    where = "WHERE 1=1"
    params = []

    if username:
        where += " AND username = %s"
        params.append(username)
    if start_date:
        where += " AND day_of_month >= %s"
        params.append(start_date)
    if end_date:
        where += " AND day_of_month <= %s"
        params.append(end_date)

    # Get the total count for pagination
    count_query = f"SELECT COUNT(*) as total FROM website_history {where}"
    count_df = pd.read_sql(count_query, conn, params=params)
    total_count = int(count_df['total'].iloc[0])

    # Get the paginated data
    data_query = f"SELECT * FROM website_history {where} ORDER BY day_of_month DESC LIMIT {page_size} OFFSET {(page - 1) * page_size}"
    df = pd.read_sql(data_query, conn, params=params)
    conn.close()

    df['day_of_month'] = pd.to_datetime(df['day_of_month']).dt.strftime('%Y-%m-%d')
    return df.to_dict(orient='records'), total_count


def fetch_top_websites(start_date, end_date, username=None, limit=20):
    """
    Fetch top visited website domains in a given date range.
    Default limit increased to 20.
    """
    conn = get_connection()
    query = """
        SELECT website_domain, COUNT(*) AS visits
        FROM website_history
        WHERE day_of_month BETWEEN %s AND %s
    """
    params = [start_date, end_date]

    if username:
        query += " AND username = %s"
        params.append(username)

    query += """
        GROUP BY website_domain
        ORDER BY visits DESC
        LIMIT %s
    """
    params.append(limit)

    df = pd.read_sql(query, conn, params=tuple(params))
    conn.close()
    return df.to_dict(orient='records')


def fetch_users():
    conn = get_connection()
    query = "SELECT DISTINCT username FROM website_history ORDER BY username"
    df = pd.read_sql(query, conn)
    conn.close()
    return df['username'].tolist()


def fetch_daily_activity(start_date, end_date, username=None):
    """Returns visits grouped by date for the line chart."""
    conn = get_connection()
    query = """
        SELECT day_of_month, COUNT(*) AS visits
        FROM website_history
        WHERE day_of_month BETWEEN %s AND %s
    """
    params = [start_date, end_date]
    if username:
        query += " AND username = %s"
        params.append(username)
    query += " GROUP BY day_of_month ORDER BY day_of_month ASC"
    df = pd.read_sql(query, conn, params=tuple(params))
    conn.close()
    df['day_of_month'] = pd.to_datetime(df['day_of_month']).dt.strftime('%Y-%m-%d')
    return df.to_dict(orient='records')


def fetch_student_summary(username):
    """Returns aggregate stats for a single student."""
    conn = get_connection()
    query = """
        SELECT
            COUNT(*) AS total_visits,
            COUNT(DISTINCT website_domain) AS unique_sites,
            COUNT(DISTINCT day_of_month) AS active_days,
            MAX(day_of_month) AS last_seen,
            MIN(day_of_month) AS first_seen
        FROM website_history
        WHERE username = %s
    """
    df = pd.read_sql(query, conn, params=(username,))

    top_query = """
        SELECT website_domain, COUNT(*) AS visits
        FROM website_history WHERE username = %s
        GROUP BY website_domain ORDER BY visits DESC LIMIT 1
    """
    top_df = pd.read_sql(top_query, conn, params=(username,))
    conn.close()

    result = df.to_dict(orient='records')[0]
    if not top_df.empty:
        result['top_domain'] = top_df.iloc[0]['website_domain']
    else:
        result['top_domain'] = 'N/A'
    # Format dates
    for field in ['last_seen', 'first_seen']:
        if result.get(field):
            result[field] = str(result[field])[:10]
    return result